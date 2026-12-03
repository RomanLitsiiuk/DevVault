import { CodeXml, Database, FlaskConical, Server, SquareTerminal, User } from 'lucide-react'
import styled from 'styled-components'

import { colors, radii, sizes } from '../../../../styles'
import type { EnvironmentType } from '../../environmentTypes'

const icons = {
  production: { Icon: Server, color: colors.environment.emerald },
  development: { Icon: CodeXml, color: colors.environment.blue },
  staging: { Icon: FlaskConical, color: colors.environment.amber },
  personal: { Icon: User, color: colors.environment.violet },
  infrastructure: { Icon: Database, color: colors.environment.cyan },
  custom: { Icon: SquareTerminal, color: colors.text.secondary }
}

const Badge = styled.span<{ $color: string }>`
  display: grid;
  flex: none;
  place-items: center;
  width: ${sizes.control.md};
  height: ${sizes.control.md};
  border-radius: ${radii.md};
  color: ${({ $color }) => $color};
  background: color-mix(in srgb, currentColor 12%, transparent);
`

const EnvironmentTypeIcon = ({ type = 'custom' }: { type?: EnvironmentType }) => {
  const { Icon, color } = icons[type]

  return (
    <Badge $color={color} aria-hidden='true'>
      <Icon size={sizes.icon.md} />
    </Badge>
  )
}

export default EnvironmentTypeIcon
