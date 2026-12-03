const Autopass = require('autopass')
const Corestore = require('corestore')

const pairingTimeout = 60_000
const invitePattern = /^[ybndrfg8ejkmcpqxot1uwisza345h769]{106}$/
const attemptIdPattern = /^[a-f0-9-]{36}$/

module.exports = function createVaultSession(directory, { bootstrap } = {}) {
  const store = new Corestore(directory)
  const selection = store.get({ name: 'devvault-active-vault', valueEncoding: 'utf-8' })
  const listeners = new Set()
  let active
  let selectedNamespace
  let attempt
  let retiring

  function notify() {
    for (const listener of listeners) listener()
  }

  const opened = open()
  opened.catch(() => {})

  async function open() {
    await selection.ready()

    if (selection.length > 0) {
      selectedNamespace = await selection.get(selection.length - 1)
    }

    const vaultStore = selectedNamespace ? store.namespace(selectedNamespace) : store.session()

    active = new Autopass(vaultStore, { bootstrap })

    await active.ready()

    active.on('update', notify)
  }

  async function checkJoin(canJoin) {
    await opened
    if (selectedNamespace) return { status: 'already-linked' }
    if (!(await canJoin())) return { status: 'not-empty' }
    return null
  }

  async function finishJoin(join, invite, canJoin) {
    let paired
    try {
      const preflight = await Promise.race([checkJoin(canJoin), join.stopped])
      if (preflight) return preflight
      if (join.stopReason) return { status: join.stopReason }

      const namespace = 'linked-' + join.id

      const pair = Autopass.pair(store.namespace(namespace), invite, { bootstrap })
      join.pair = pair
      const opening = Promise.all([pair.ready(), pair.finished()]).then(async ([, vault]) => {
        await vault.ready()
        return { vault }
      })
      const result = await Promise.race([opening, join.stopped])

      if ('status' in result) {
        return result
      }

      paired = result.vault

      if (join.stopReason) {
        return { status: join.stopReason }
      }

      if (!paired.writable) {
        return { status: 'read-only' }
      }

      join.committing = true

      await selection.append(namespace)

      const previous = active

      previous.removeListener('update', notify)

      active = paired

      selectedNamespace = namespace

      active.on('update', notify)

      notify()

      retiring = previous.close().catch(() => {})

      return { status: 'linked' }
    } finally {
      const { pair } = join
      if (pair && active !== paired) {
        if (!paired) {
          await pair.close().catch(() => {})
        }
        await (paired ?? pair.pass)?.close().catch(() => {})
      }
    }
  }

  return {
    get joining() {
      return Boolean(attempt && !attempt.stopReason)
    },
    async get() {
      await opened
      return active
    },
    onChanged(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    join({ id, invite } = {}, canJoin) {
      if (typeof id !== 'string' || !attemptIdPattern.test(id)) {
        throw new Error('Invalid pairing attempt')
      }
      if (typeof invite !== 'string' || !invitePattern.test(invite)) {
        return { status: 'invalid-code' }
      }
      if (attempt) return { status: 'busy' }

      let stop
      const stopped = new Promise((resolve) => {
        stop = resolve
      })

      const join = {
        id,
        stopped,
        stopReason: null,
        committing: false,
        pair: null,
        stop(reason) {
          if (join.committing || join.stopReason) return false
          join.stopReason = reason
          stop({ status: reason })
          return true
        }
      }

      attempt = join
      const timeout = setTimeout(() => join.stop('timeout'), pairingTimeout)
      join.done = finishJoin(join, invite, canJoin)
        .catch(() => ({ status: 'failed' }))
        .finally(() => {
          clearTimeout(timeout)
          attempt = undefined
        })
      return join.done
    },
    cancelJoin(id) {
      if (!attempt || attempt.id !== id || attempt.pair?.pass) return false
      return attempt.stop('canceled')
    },
    async close() {
      attempt?.stop('canceled')
      try {
        await attempt?.done
        await opened.catch(() => {})
        active?.removeListener('update', notify)
        await active?.close()
        await retiring
      } finally {
        await store.close()
      }
    }
  }
}
