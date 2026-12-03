const { mkdtemp, rename, rm, writeFile } = require('node:fs/promises')
const { dirname, join } = require('node:path')
const { dialog } = require('electron')

const serializeEnvironment = require('./serializeEnvironment')

module.exports = async function exportEnvironment(window, variables) {
  const result = serializeEnvironment(variables)
  if (!('contents' in result)) return result
  const { contents } = result

  const { canceled, filePath } = await dialog.showSaveDialog(window, {
    title: 'Export .env',
    defaultPath: 'environment.env',
    buttonLabel: 'Export',
    properties: ['createDirectory', 'showOverwriteConfirmation', 'dontAddToRecent']
  })

  if (canceled) return { status: 'canceled' }

  if (process.mas) {
    await writeFile(filePath, contents, { mode: 0o600 })
    return { status: 'saved' }
  }

  const directory = await mkdtemp(join(dirname(filePath), '.devvault-'))
  const stagedFile = join(directory, '.env')
  try {
    await writeFile(stagedFile, contents, { mode: 0o600 })
    await rename(stagedFile, filePath)
  } finally {
    await rm(directory, { recursive: true, force: true }).catch(() => {})
  }

  return { status: 'saved' }
}
