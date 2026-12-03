const { mkdtemp, rename, rm, writeFile } = require('node:fs/promises')
const { dirname, join } = require('node:path')
const { parseEnv } = require('node:util')
const { dialog } = require('electron')

function serializeVariable({ name, value }) {
  if (value.includes('\0')) return null

  for (const quote of ['', "'", '"', '`']) {
    if (quote ? value.includes(quote) : /^['"`]/.test(value.trimStart())) continue

    const line = `${name}=${quote}${value}${quote}\n`
    const parsed = parseEnv(line)
    if (Object.keys(parsed).length === 1 && parsed[name] === value) return line
  }

  return null
}

module.exports = async function exportEnvironment(window, variables) {
  const lines = []
  for (const variable of variables) {
    const line = serializeVariable(variable)
    if (line === null) return { status: 'unsupported-value', name: variable.name }
    lines.push(line)
  }

  const contents = lines.join('')
  const parsed = parseEnv(contents)
  const mismatch = variables.find(({ name, value }) => parsed[name] !== value)
  if (mismatch) return { status: 'unsupported-value', name: mismatch.name }
  if (Object.keys(parsed).length !== variables.length) {
    throw new Error('Invalid serialized environment.')
  }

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
