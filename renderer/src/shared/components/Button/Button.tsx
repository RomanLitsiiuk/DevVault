import styled from 'styled-components'

import { borderWidths, colors, radii, sizes, spacing } from '../../../styles'

const Button = styled.button`
  min-height: ${sizes.control.md};
  padding-inline: ${spacing.s};
  border: ${borderWidths.default} solid ${colors.border.strong};
  border-radius: ${radii.sm};
  color: ${colors.text.primary};
  background: ${colors.background.surface};
  cursor: pointer;
`

export default Button
