import { Eye, EyeOff, Trash2 } from 'lucide-react'
import { useId, useState } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import styled from 'styled-components'

import { Button, Input } from '../../../../shared/components'
import { colors, sizes, spacing, typography } from '../../../../styles'

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  width: 100%;
  gap: ${spacing.s};
`

const VariableInput = styled(Input)`
  font-family: ${typography.fontFamily.mono};
  font-size: ${typography.fontSize.code};
`

const Field = styled.div`
  display: grid;
  flex: 1 1 180px;
  min-width: 0;
  gap: ${spacing.xs};
`

const Actions = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  gap: ${spacing.s};
`

const IconButton = styled(Button)`
  display: grid;
  place-items: center;
  width: ${sizes.control.md};
  padding: 0;
  color: ${colors.text.secondary};

  &:hover {
    background: ${colors.background.hover};
    color: ${colors.text.primary};
  }
`

type Props = {
  index: number
  nameField: UseFormRegisterReturn
  valueField: UseFormRegisterReturn
  error?: string
  onRemove: () => void
}

const VariableField = ({ index, nameField, valueField, error, onRemove }: Props) => {
  const [revealed, setRevealed] = useState(false)

  const rowId = useId()

  const RevealIcon = revealed ? EyeOff : Eye
  const revealLabel = revealed ? 'Hide value' : 'Reveal value'

  return (
    <Row role='group' aria-label={`Variable ${index + 1}`}>
      <Field>
        <label htmlFor={`${rowId}-name`}>Variable name</label>
        <VariableInput
          {...nameField}
          id={`${rowId}-name`}
          placeholder='API_URL'
          spellCheck={false}
          error={error}
        />
      </Field>
      <Field>
        <label htmlFor={`${rowId}-value`}>Value</label>
        <Actions>
          <VariableInput
            {...valueField}
            id={`${rowId}-value`}
            type={revealed ? 'text' : 'password'}
            autoComplete='off'
          />
          <IconButton
            type='button'
            aria-label={revealLabel}
            title={revealLabel}
            onClick={() => setRevealed(!revealed)}
          >
            <RevealIcon size={sizes.icon.sm} aria-hidden='true' />
          </IconButton>
          <IconButton
            type='button'
            aria-label='Remove variable'
            title='Remove variable'
            onClick={onRemove}
          >
            <Trash2 size={sizes.icon.sm} aria-hidden='true' />
          </IconButton>
        </Actions>
      </Field>
    </Row>
  )
}

export default VariableField
