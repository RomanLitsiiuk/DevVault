import { parseEnv } from 'node:util'
import { describe, expect, it } from 'vitest'

import serializeEnvironment from './serializeEnvironment.js'

describe('serializeEnvironment', () => {
  it('exports plain values with a final newline', () => {
    expect(serializeEnvironment([{ name: 'PORT', value: '8000' }])).toEqual({
      contents: 'PORT=8000\n'
    })
  })

  it('preserves empty, padded, multiline and special-character values', () => {
    const values = {
      EMPTY: '',
      LABEL: '  padded  ',
      KEY: 'first line\nsecond line',
      URL: 'https://example.test/?a=b#section',
      LITERAL: 'path\\new',
      UNICODE: 'żółć'
    }

    const { contents } = serializeEnvironment(
      Object.entries(values).map(([name, value]) => ({ name, value }))
    )

    expect({ ...parseEnv(contents) }).toEqual(values)
  })

  it('preserves adjacent quoted values when the full file is parsed', () => {
    const variables = [
      { name: 'FIRST', value: "'" },
      { name: 'SECOND', value: "'" },
      { name: 'THIRD', value: '"`#sample' }
    ]

    const { contents } = serializeEnvironment(variables)

    expect({ ...parseEnv(contents) }).toEqual({
      FIRST: "'",
      SECOND: "'",
      THIRD: '"`#sample'
    })
  })

  it('identifies an unrepresentable value without returning partial file contents', () => {
    expect(
      serializeEnvironment([
        { name: 'PORT', value: '8000' },
        { name: 'INVALID', value: 'before\0after' }
      ])
    ).toEqual({ status: 'unsupported-value', name: 'INVALID' })
  })
})
