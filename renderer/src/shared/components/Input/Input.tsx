import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import styled from 'styled-components'

import { borderWidths, colors, radii, sizes, spacing } from '../../../styles'

const Field = styled.span`
  display: grid;
  min-width: 0;
  gap: ${spacing.xs};
`

const Control = styled.span`
  position: relative;
  display: block;
`

const LeadingIcon = styled.span`
  position: absolute;
  inset-inline-start: ${spacing.m};
  top: 50%;
  display: grid;
  place-items: center;
  transform: translateY(-50%);
  pointer-events: none;
  color: ${colors.text.secondary};
`

const ErrorMessage = styled.span`
  color: ${colors.feedback.error.foreground};
`

const NativeInput = styled.input<{ $hasLeadingIcon: boolean }>`
  --input-focus-color: ${colors.border.focus};

  width: 100%;
  min-height: ${sizes.control.md};
  padding-inline: ${spacing.m};
  padding-inline-start: ${({ $hasLeadingIcon }) => ($hasLeadingIcon ? sizes.control.md : spacing.m)};
  border: ${borderWidths.default} solid ${colors.border.strong};
  border-radius: ${radii.sm};
  background: ${colors.background.input};
  color: ${colors.text.primary};

  &::placeholder {
    color: ${colors.text.secondary};
  }

  &[aria-invalid='true'] {
    --input-focus-color: ${colors.border.error};
    border-color: ${colors.border.error};
  }

  &:focus {
    border-color: var(--input-focus-color);
    outline: none;
    box-shadow: inset 0 0 0 ${borderWidths.default} var(--input-focus-color);

    @media (forced-colors: active) {
      outline: ${borderWidths.focus} solid Highlight;
      outline-offset: 0;
    }
  }
`

type Props = ComponentPropsWithRef<'input'> & {
  leadingIcon?: ReactNode
  error?: string
}

const Input = ({
  leadingIcon,
  error,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: Props) => {
  const errorId = useId()

  const descriptionIds = error ? [describedBy, errorId].filter(Boolean).join(' ') : describedBy

  return (
    <Field>
      <Control>
        {leadingIcon && <LeadingIcon aria-hidden='true'>{leadingIcon}</LeadingIcon>}
        <NativeInput
          {...props}
          $hasLeadingIcon={Boolean(leadingIcon)}
          aria-invalid={error ? true : invalid}
          aria-describedby={descriptionIds}
        />
      </Control>
      {error && <ErrorMessage id={errorId}>{error}</ErrorMessage>}
    </Field>
  )
}

export default Input
