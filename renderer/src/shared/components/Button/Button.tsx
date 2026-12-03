import styled, { css } from 'styled-components'

import { borderWidths, colors, radii, sizes, spacing } from '../../../styles'

const variants = {
  button: '',
  danger: css`
    border-color: ${colors.border.error};
    color: ${colors.feedback.error.foreground};

    &:hover:not(:disabled) {
      background: ${colors.feedback.error.background};
    }

    &:disabled {
      opacity: 0.6;
    }
  `,
  submit: css`
    border-color: ${colors.accent.default};
    background: ${colors.accent.default};
    color: ${colors.text.inverse};

    &:hover:not(:disabled) {
      background: ${colors.accent.hover};
    }

    &:disabled {
      border-color: ${colors.border.default};
      background: ${colors.background.surface};
      color: ${colors.text.secondary};
    }
  `
}

const Button = styled.button<{ $variant?: keyof typeof variants }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${spacing.xs};
  min-height: ${sizes.control.md};
  padding-inline: ${spacing.s};
  border: ${borderWidths.default} solid ${colors.border.strong};
  border-radius: ${radii.sm};
  color: ${colors.text.primary};
  background: ${colors.background.surface};
  cursor: pointer;

  &:disabled {
    cursor: default;
  }

  ${({ $variant, type }) => variants[$variant ?? (type === 'submit' ? 'submit' : 'button')]}
`

export default Button
