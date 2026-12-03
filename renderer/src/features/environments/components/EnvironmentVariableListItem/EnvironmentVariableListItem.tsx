import { Copy, Eye, EyeOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import styled from 'styled-components'

import { Button } from '../../../../shared/components'
import { borderWidths, colors, radii, sizes, spacing, typography } from '../../../../styles'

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

const ValueArea = styled.dd`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
  gap: ${spacing.xs} ${spacing.s};
  margin: 0;
`

const Value = styled.span<{ $revealed: boolean }>`
  align-self: center;
  white-space: pre-wrap;
  color: ${({ $revealed }) => ($revealed ? colors.text.primary : colors.text.secondary)};
`

const Actions = styled.div`
  display: flex;
  gap: ${spacing.xs};
`

const IconButton = styled(Button)`
  display: grid;
  place-items: center;
  width: ${sizes.control.sm};
  min-height: ${sizes.control.sm};
  padding: 0;
  border-color: transparent;
  background: transparent;
  color: ${colors.text.secondary};

  &:hover {
    background: ${colors.background.hover};
    color: ${colors.text.primary};
  }
`

const CopyStatus = styled.span<{ $failed: boolean }>`
  grid-column: 1 / -1;
  font-family: ${typography.fontFamily.sans};
  color: ${({ $failed }) =>
    $failed ? colors.feedback.error.foreground : colors.feedback.success.foreground};
`

const EnvironmentVariableListItem = ({ name, value }: { name: string; value: string }) => {
  const [revealed, setRevealed] = useState(false)
  const [copyStatus, setCopyStatus] = useState<'copied' | 'failed' | null>(null)

  useEffect(() => {
    if (copyStatus !== 'copied') return

    const timer = window.setTimeout(() => setCopyStatus(null), 2000)
    return () => window.clearTimeout(timer)
  }, [copyStatus])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('failed')
    }
  }

  const RevealIcon = revealed ? EyeOff : Eye
  const revealLabel = revealed ? 'Hide value' : 'Reveal value'

  return (
    <Row>
      <dt>{name}</dt>
      <ValueArea>
        <Value $revealed={revealed} aria-label={revealed ? undefined : 'Value hidden'}>
          {revealed ? value || 'Empty value' : '••••••••'}
        </Value>
        <Actions>
          <IconButton
            type='button'
            aria-label={`${revealLabel} for ${name}`}
            title={revealLabel}
            onClick={() => setRevealed((previous) => !previous)}
          >
            <RevealIcon size={sizes.icon.sm} aria-hidden='true' />
          </IconButton>
          <IconButton
            type='button'
            aria-label={`Copy value for ${name}`}
            title='Copy value'
            onClick={() => void copy()}
          >
            <Copy size={sizes.icon.sm} aria-hidden='true' />
          </IconButton>
        </Actions>
        {copyStatus && (
          <CopyStatus role='status' $failed={copyStatus === 'failed'}>
            {copyStatus === 'copied' ? 'Copied' : 'Could not copy value.'}
          </CopyStatus>
        )}
      </ValueArea>
    </Row>
  )
}

export default EnvironmentVariableListItem
