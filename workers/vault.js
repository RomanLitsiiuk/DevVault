const environmentTypes = require('../shared/environment-types.json')
const createVaultSession = require('./vaultSession')

const recordPrefix = 'environment:'
const entryIdPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/

async function getInvitationId(vault) {
  const record = await vault.base.view.findOne('@autopass/invite', {})
  return record ? record.id.toString('hex') : null
}

function isEnvironmentDraft(draft) {
  if (
    typeof draft?.name !== 'string' ||
    !draft.name.trim() ||
    typeof draft.label !== 'string' ||
    (draft.type !== undefined &&
      (typeof draft.type !== 'string' || !Object.hasOwn(environmentTypes, draft.type))) ||
    !Array.isArray(draft.variables)
  ) {
    return false
  }

  const names = new Set()

  for (const variable of draft.variables) {
    if (
      typeof variable?.name !== 'string' ||
      !/^[A-Za-z_][A-Za-z0-9_]*$/.test(variable.name) ||
      typeof variable.value !== 'string' ||
      names.has(variable.name)
    ) {
      return false
    }
    names.add(variable.name)
  }

  return true
}

function matchesDraft(saved, { name, label, variables, type = 'custom' }) {
  return (
    saved.name === name &&
    saved.label === label &&
    (saved.type ?? 'custom') === type &&
    JSON.stringify(saved.variables) === JSON.stringify(variables)
  )
}

module.exports = function createVault(directory, options) {
  const session = createVaultSession(directory, options)
  let pendingWrite = Promise.resolve()
  let pendingInvitation = Promise.resolve()

  function queueWrite(write) {
    if (session.joining) return Promise.reject(new Error('Pairing is in progress'))

    const result = pendingWrite.then(write)
    pendingWrite = result.catch(() => {})
    return result
  }

  function queueInvitation(action) {
    const result = pendingInvitation.then(async () => {
      if (session.joining) throw new Error('Pairing is in progress')

      return action(await session.get())
    })
    pendingInvitation = result.catch(() => {})
    return result
  }

  async function create({ id, draft } = {}) {
    if (typeof id !== 'string' || !entryIdPattern.test(id) || !isEnvironmentDraft(draft)) {
      throw new Error('Invalid environment draft')
    }

    const vault = await session.get()

    const key = recordPrefix + id
    const { name, label, variables, type = 'custom' } = draft
    const existing = await vault.get(key)

    if (existing) {
      const saved = JSON.parse(existing.value)
      if (!matchesDraft(saved, draft)) {
        return { conflict: true }
      }

      return { id, name, label, type, createdAt: saved.createdAt ?? null }
    }

    const createdAt = Date.now()
    await vault.add(key, JSON.stringify({ name, label, variables, type, createdAt }))

    return { id, name, label, type, createdAt }
  }

  async function update({ id, draft, expectedUpdatedAt } = {}) {
    if (
      typeof id !== 'string' ||
      !entryIdPattern.test(id) ||
      !isEnvironmentDraft(draft) ||
      (expectedUpdatedAt !== null && !Number.isSafeInteger(expectedUpdatedAt))
    ) {
      throw new Error('Invalid environment update')
    }

    const vault = await session.get()

    const key = recordPrefix + id
    const existing = await vault.get(key)
    if (!existing) return { error: 'missing' }

    const saved = JSON.parse(existing.value)
    const { createdAt = null, updatedAt = null } = saved
    const { name, label, variables, type = 'custom' } = draft

    if (matchesDraft(saved, draft)) return { id, name, label, type, createdAt, updatedAt }
    if (updatedAt !== expectedUpdatedAt) return { error: 'conflict' }

    const nextUpdatedAt = Math.max(Date.now(), (updatedAt ?? createdAt ?? 0) + 1)
    const value = { ...saved, name, label, variables, type, updatedAt: nextUpdatedAt }
    await vault.add(key, JSON.stringify(value), existing.file)

    return { id, name, label, type, createdAt, updatedAt: nextUpdatedAt }
  }

  async function remove(id) {
    if (typeof id !== 'string' || !entryIdPattern.test(id)) {
      throw new Error('Invalid environment ID')
    }

    const vault = await session.get()

    const key = recordPrefix + id
    if (await vault.get(key)) await vault.remove(key)
  }

  async function list() {
    const vault = await session.get()
    const entries = []

    for await (const { key, value } of vault.list()) {
      if (!key.startsWith(recordPrefix)) continue

      const { name, label, type = 'custom', createdAt = null } = JSON.parse(value)

      entries.push({ id: key.slice(recordPrefix.length), name, label, type, createdAt })
    }

    return entries
  }

  return {
    onChanged: session.onChanged,
    async get(id) {
      if (typeof id !== 'string' || !entryIdPattern.test(id)) {
        return null
      }

      const vault = await session.get()

      const record = await vault.get(recordPrefix + id)

      if (!record) {
        return null
      }

      const {
        name,
        label,
        variables,
        type = 'custom',
        createdAt = null,
        updatedAt = null
      } = JSON.parse(record.value)

      return { id, name, label, variables, type, createdAt, updatedAt }
    },
    list,
    create: (request) => queueWrite(() => create(request)),
    update: (request) => queueWrite(() => update(request)),
    remove: (id) => queueWrite(() => remove(id)),
    createInvite: () =>
      queueInvitation(async (vault) => {
        const code = await vault.createInvite()
        const id = await getInvitationId(vault)
        return id ? { id, code } : null
      }),
    async hasInvite(id) {
      return typeof id === 'string' && (await getInvitationId(await session.get())) === id
    },
    revokeInvite: (id) =>
      queueInvitation(async (vault) => {
        if (typeof id !== 'string' || (await getInvitationId(vault)) !== id) return false

        await vault.deleteInvite()
        return true
      }),
    join: (request) =>
      session.join(request, async () => {
        await pendingWrite
        return (await list()).length === 0
      }),
    cancelJoin: session.cancelJoin,
    async close() {
      await pendingWrite
      await session.close()
    }
  }
}
