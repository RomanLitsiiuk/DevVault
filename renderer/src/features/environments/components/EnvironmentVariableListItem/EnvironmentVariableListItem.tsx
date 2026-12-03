import { Copy, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import styled from 'styled-components'

import { Button } from '../../../../shared/components'
import { borderWidths, colors, radii, sizes, spacing, typography } from '../../../../styles'

const Row = styled.div`
  display: grid;
  grid-template-columns: var(--variable-columns);
  align-items: start;
  gap: ${spacing.xs} ${spacing.m};
  padding: ${spacing.s} ${spacing.m};
  font-family: ${typography.fontFamily.mono};
  font-size: ${typography.fontSize.code};
  overflow-wrap: anywhere;

  & + & {
    border-top: ${borderWidths.default} solid ${colors.border.default};
  }
`

const Name = styled.dt`
  display: flex;
  align-items: center;
  min-height: ${sizes.control.sm};
  min-width: 0;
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

const EnvironmentVariableListItem = ({ name, value }: { name: string; value: string }) => {
  const [revealed, setRevealed] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      toast.success('Value copied')
    } catch {
      toast.error('Could not copy value')
    }
  }

  const RevealIcon = revealed ? EyeOff : Eye
  const revealLabel = revealed ? 'Hide value' : 'Reveal value'

  return (
    <Row>
      <Name>{name}</Name>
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
      </ValueArea>
    </Row>
  )
}

export default EnvironmentVariableListItem
