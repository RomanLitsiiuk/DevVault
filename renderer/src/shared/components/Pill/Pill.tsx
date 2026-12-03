import type { PropsWithChildren } from 'react'
import styled from 'styled-components'

import { borderWidths, colors, radii, spacing, typography } from '../../../styles'

const Badge = styled.span<{ $color: string }>`
  display: inline-flex;
  align-items: center;
  padding: ${spacing.xs} ${spacing.s};
  border: ${borderWidths.default} solid color-mix(in srgb, currentColor 32%, transparent);
  border-radius: ${radii.full};
  background: color-mix(in srgb, currentColor 12%, transparent);
  color: ${({ $color }) => $color};
  font-size: ${typography.fontSize.sm};
`

const Pill = ({
  children,
  color = colors.text.secondary
}: PropsWithChildren<{ color?: string }>) => <Badge $color={color}>{children}</Badge>

export default Pill
