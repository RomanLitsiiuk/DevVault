const Autopass = require('autopass')
const Corestore = require('corestore')

const recordPrefix = 'environment:'

function isEnvironmentDraft(draft) {
  if (
    typeof draft?.name !== 'string' ||
    !draft.name.trim() ||
    typeof draft.label !== 'string' ||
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

module.exports = function createVault(directory) {
  const store = new Corestore(directory)
  const vault = new Autopass(store, { replicate: false })

  return {
    async list() {
      await vault.ready()
      const entries = []

      for await (const { key, value } of vault.list()) {
        if (!key.startsWith(recordPrefix)) continue

        const { name, label, createdAt = null } = JSON.parse(value)

        entries.push({ id: key.slice(recordPrefix.length), name, label, createdAt })
      }

      return entries
    },
    async create(id, draft) {
      if (!isEnvironmentDraft(draft)) throw new Error('Invalid environment draft')

      await vault.ready()

      const { name, label, variables } = draft
      const createdAt = Date.now()

      await vault.add(recordPrefix + id, JSON.stringify({ name, label, variables, createdAt }))

      return { id, name, label, createdAt }
    },
    async close() {
      try {
        await vault.close()
      } finally {
        await store.close()
      }
    }
  }
}
