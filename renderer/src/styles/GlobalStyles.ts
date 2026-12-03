import { createGlobalStyle } from 'styled-components'

import { borderWidths, colors, typography } from '.'

export const GlobalStyles = createGlobalStyle`
  *, *::before, *::after {
    box-sizing: border-box;
  }

  html, body, #root {
    height: 100%;
  }

  :root {
    color-scheme: dark;
    font: ${typography.fontWeight.regular}
      ${typography.fontSize.base}/${typography.lineHeight.base}
      ${typography.fontFamily.sans};
    color: ${colors.text.primary};
    background: ${colors.background.canvas};
    scrollbar-color: ${colors.border.strong} transparent;
  }

  body {
    margin: 0;
  }

  button, input, select, textarea {
    font: inherit;
  }

  :focus-visible {
    outline: ${borderWidths.focus} solid
      ${colors.border.focus};
    outline-offset: 2px;
  }

  ::selection {
    color: ${colors.text.inverse};
    background: ${colors.accent.hover};
  }
`
