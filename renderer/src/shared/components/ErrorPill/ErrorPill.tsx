import { CircleAlert } from 'lucide-react'
import styled from 'styled-components'

import { colors, radii, sizes, spacing } from '../../../styles'
import Button from '../Button/Button'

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

const Message = styled.span`
  flex: 1;
  min-width: 0;
`

const RetryButton = styled(Button)`
  flex: none;
  align-self: center;
  min-height: ${sizes.control.sm};
`

type Props = {
  message: string
  onRetry?: () => void
}

const ErrorPill = ({ message, onRetry }: Props) => (
  <Pill>
    <Icon aria-hidden='true' />
    <Message role='alert'>{message}</Message>
    {onRetry && (
      <RetryButton type='button' onClick={onRetry}>
        Retry
      </RetryButton>
    )}
  </Pill>
)

export default ErrorPill
