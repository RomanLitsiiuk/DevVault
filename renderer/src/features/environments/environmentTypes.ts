import environmentTypes from '../../../../shared/environment-types.json'

export { environmentTypes }

export type EnvironmentType = keyof typeof environmentTypes

export const isEnvironmentType = (value: unknown): value is EnvironmentType =>
  typeof value === 'string' && Object.hasOwn(environmentTypes, value)
