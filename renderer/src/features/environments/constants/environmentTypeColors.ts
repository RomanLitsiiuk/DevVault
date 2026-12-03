import { colors } from '../../../styles'
import type { EnvironmentType } from '../types/environmentType'

export const environmentTypeColors: Record<EnvironmentType, string> = {
  production: colors.environment.emerald,
  development: colors.environment.blue,
  staging: colors.environment.amber,
  personal: colors.environment.violet,
  infrastructure: colors.environment.cyan,
  custom: colors.text.secondary
}
