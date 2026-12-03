import styled from 'styled-components'

import { borderWidths, colors, radii, spacing, typography } from '../../../../styles'

const Row = styled.div`
  display: grid;
  gap: ${spacing.xs};
  padding: ${spacing.m};
  border: ${borderWidths.default} solid ${colors.border.default};
  border-radius: ${radii.md};
  background: ${colors.background.sidebar};
  font-family: ${typography.fontFamily.mono};
  font-size: ${typography.fontSize.code};
  overflow-wrap: anywhere;
`

const Mask = styled.dd`
  margin: 0;
  color: ${colors.text.secondary};
`

const EnvironmentVariableListItem = ({ name }: { name: string }) => (
  <Row>
    <dt>{name}</dt>
    <Mask aria-label='Value hidden'>••••••••</Mask>
  </Row>
)

export default EnvironmentVariableListItem
