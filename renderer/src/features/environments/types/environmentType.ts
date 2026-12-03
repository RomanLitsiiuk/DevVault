import environmentTypeLabels from '../../../../../shared/environment-types.json'

export { environmentTypeLabels }

export type EnvironmentType = keyof typeof environmentTypeLabels

export const isEnvironmentType = (value: unknown): value is EnvironmentType =>
  typeof value === 'string' && Object.hasOwn(environmentTypeLabels, value)
