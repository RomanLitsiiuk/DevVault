const { parseEnv } = require('node:util')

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

module.exports = function serializeEnvironment(variables) {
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

  return { contents }
}
