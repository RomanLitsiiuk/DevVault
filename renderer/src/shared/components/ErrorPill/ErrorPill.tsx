import { CircleAlert } from 'lucide-react'
import styled from 'styled-components'

import { colors, radii, sizes, spacing } from '../../../styles'

const Pill = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${spacing.s};
  width: 100%;
  padding: ${spacing.s} ${spacing.m};
  border-radius: ${radii.lg};
  background: ${colors.feedback.error.background};
  color: ${colors.feedback.error.foreground};
  overflow-wrap: anywhere;
`

const Icon = styled(CircleAlert)`
  flex: none;
  width: ${sizes.icon.sm};
  height: ${sizes.icon.sm};
  margin-top: 2px;
`

const ErrorPill = ({ message }: { message: string }) => (
  <Pill role='alert'>
    <Icon aria-hidden='true' />
    <span>{message}</span>
  </Pill>
)

export default ErrorPill
