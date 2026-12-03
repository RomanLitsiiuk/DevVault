import { describe, expect, it } from 'vitest'

import { environmentFormSchema } from './environmentFormSchema'

const draft = { name: 'Website', label: '', type: 'development', variables: [] }

describe('environmentFormSchema', () => {
  it('allows an environment with no variables', () => {
    expect(environmentFormSchema.parse(draft)).toEqual(draft)
  })

  it('trims names and labels while preserving variable values', () => {
    const parsed = environmentFormSchema.parse({
      ...draft,
      name: ' Website ',
      label: ' Payments ',
      variables: [
        { name: ' API_URL ', value: ' https://example.test ' },
        { name: '_EMPTY', value: '' }
      ]
    })

    expect(parsed).toEqual({
      ...draft,
      label: 'Payments',
      variables: [
        { name: 'API_URL', value: ' https://example.test ' },
        { name: '_EMPTY', value: '' }
      ]
    })
  })

  it.each(['', '2INVALID', 'INVALID-NAME'])('rejects invalid key %j', (name) => {
    const result = environmentFormSchema.safeParse({
      ...draft,
      variables: [{ name, value: '' }]
    })

    expect(result.error?.issues).toEqual([
      expect.objectContaining({ path: ['variables', 0, 'name'] })
    ])
  })

  it('reports the later duplicate after trimming keys', () => {
    const result = environmentFormSchema.safeParse({
      ...draft,
      variables: [
        { name: ' API_URL ', value: 'first' },
        { name: 'API_URL', value: 'second' }
      ]
    })

    expect(result.error?.issues).toEqual([
      expect.objectContaining({
        path: ['variables', 1, 'name'],
        message: 'A variable with this name already exists.'
      })
    ])
  })
})
