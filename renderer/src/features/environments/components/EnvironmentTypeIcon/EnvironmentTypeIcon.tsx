import { CodeXml, Database, FlaskConical, Server, SquareTerminal, User } from 'lucide-react'
import styled from 'styled-components'

import { radii, sizes } from '../../../../styles'
import { environmentTypeColors } from '../../constants/environmentTypeColors'
import type { EnvironmentType } from '../../types/environmentType'

const icons = {
  production: Server,
  development: CodeXml,
  staging: FlaskConical,
  personal: User,
  infrastructure: Database,
  custom: SquareTerminal
}

const Badge = styled.span<{ $color: string; $size: 'md' | 'lg' }>`
  display: grid;
  flex: none;
  place-items: center;
  width: ${({ $size }) => sizes.control[$size]};
  height: ${({ $size }) => sizes.control[$size]};
  border-radius: ${radii.md};
  color: ${({ $color }) => $color};
  background: color-mix(in srgb, currentColor 12%, transparent);
`

const EnvironmentTypeIcon = ({
  type = 'custom',
  size = 'md'
}: {
  type?: EnvironmentType
  size?: 'md' | 'lg'
}) => {
  const Icon = icons[type]

  return (
    <Badge $color={environmentTypeColors[type]} $size={size} aria-hidden='true'>
      <Icon size={sizes.icon[size]} />
    </Badge>
  )
}

export default EnvironmentTypeIcon
