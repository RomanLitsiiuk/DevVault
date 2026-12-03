const Autopass = require('autopass')
const Corestore = require('corestore')

const environmentTypes = require('../shared/environment-types.json')

const recordPrefix = 'environment:'
const entryIdPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/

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

module.exports = function createVault(directory) {
  const store = new Corestore(directory)
  const vault = new Autopass(store, { replicate: false })
  let pendingWrite = Promise.resolve()

  function queueWrite(write) {
    const result = pendingWrite.then(write)
    pendingWrite = result.catch(() => {})
    return result
  }

  async function create({ id, draft } = {}) {
    if (typeof id !== 'string' || !entryIdPattern.test(id) || !isEnvironmentDraft(draft)) {
      throw new Error('Invalid environment draft')
    }

    await vault.ready()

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

    await vault.ready()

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

    await vault.ready()

    const key = recordPrefix + id
    if (await vault.get(key)) await vault.remove(key)
  }

  return {
    onChanged(listener) {
      vault.on('update', listener)
      return () => vault.removeListener('update', listener)
    },
    async get(id) {
      if (typeof id !== 'string' || !entryIdPattern.test(id)) {
        return null
      }

      await vault.ready()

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
    async list() {
      await vault.ready()
      const entries = []

      for await (const { key, value } of vault.list()) {
        if (!key.startsWith(recordPrefix)) continue

        const { name, label, type = 'custom', createdAt = null } = JSON.parse(value)

        entries.push({ id: key.slice(recordPrefix.length), name, label, type, createdAt })
      }

      return entries
    },
    create: (request) => queueWrite(() => create(request)),
    update: (request) => queueWrite(() => update(request)),
    remove: (id) => queueWrite(() => remove(id)),
    async close() {
      try {
        await pendingWrite
        await vault.close()
      } finally {
        await store.close()
      }
    }
  }
}
