import * as RadixSelect from '@radix-ui/react-select'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'
import type { ReactNode, Ref } from 'react'
import styled from 'styled-components'

import {
  borderWidths,
  colors,
  radii,
  shadows,
  sizes,
  spacing,
  typography,
  zIndex
} from '../../../styles'

const Trigger = styled(RadixSelect.Trigger)`
  display: flex;
  align-items: center;
  gap: ${spacing.s};
  width: 100%;
  min-width: 0;
  min-height: ${sizes.control.lg};
  padding: ${spacing.xs} ${spacing.s};
  border: ${borderWidths.default} solid ${colors.border.strong};
  border-radius: ${radii.sm};
  background: ${colors.background.input};
  color: ${colors.text.primary};
  text-align: start;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${colors.background.hover};
  }

  &[data-state='open'] {
    border-color: ${colors.border.focus};
  }

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
`

const TriggerLabel = styled.span`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

const Chevron = styled(RadixSelect.Icon)`
  display: grid;
  flex: none;
  color: ${colors.text.secondary};
`

const Panel = styled(RadixSelect.Content)`
  z-index: ${zIndex.dropdown};
  width: var(--radix-select-trigger-width);
  max-width: var(--radix-select-content-available-width);
  max-height: var(--radix-select-content-available-height);
  overflow: hidden;
  border: ${borderWidths.default} solid ${colors.border.default};
  border-radius: ${radii.md};
  background: ${colors.background.elevated};
  color: ${colors.text.primary};
  box-shadow: ${shadows.md};
`

const Options = styled(RadixSelect.Viewport)`
  padding: ${spacing.xs};
`

const Option = styled(RadixSelect.Item)`
  display: flex;
  align-items: center;
  gap: ${spacing.s};
  min-width: 0;
  min-height: ${sizes.control.lg};
  padding: ${spacing.xs} ${spacing.s};
  border-radius: ${radii.sm};
  cursor: pointer;

  &[data-state='checked'] {
    background: ${colors.background.selected};
  }

  &[data-highlighted] {
    outline: none;
    background: ${colors.background.hover};
    box-shadow: inset 0 0 0 ${borderWidths.default} ${colors.border.strong};
  }
`

const OptionLabel = styled.span`
  display: grid;
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
`

const Description = styled.span`
  color: ${colors.text.secondary};
  font-size: ${typography.fontSize.sm};
  line-height: ${typography.lineHeight.sm};
`

const Indicator = styled(RadixSelect.ItemIndicator)`
  display: grid;
  flex: none;
  color: ${colors.text.accent};
`

const ScrollUp = styled(RadixSelect.ScrollUpButton)`
  display: grid;
  place-items: center;
  min-height: ${sizes.control.sm};
  color: ${colors.text.secondary};
`

const ScrollDown = styled(RadixSelect.ScrollDownButton)`
  display: grid;
  place-items: center;
  min-height: ${sizes.control.sm};
  color: ${colors.text.secondary};
`

type Props = {
  id: string
  name?: string
  value: string
  options: readonly {
    value: string
    label: string
    icon?: ReactNode
    description?: string
  }[]
  onValueChange: (value: string) => void
  onBlur?: () => void
  disabled?: boolean
  ref?: Ref<HTMLButtonElement>
}

const Select = ({ id, name, value, options, onValueChange, onBlur, disabled, ref }: Props) => {
  const selected = options.find((option) => option.value === value)

  return (
    <RadixSelect.Root name={name} value={value} disabled={disabled} onValueChange={onValueChange}>
      <Trigger id={id} ref={ref} onBlur={onBlur}>
        {selected?.icon}
        <TriggerLabel>
          <RadixSelect.Value />
        </TriggerLabel>
        <Chevron asChild>
          <ChevronDown size={sizes.icon.sm} aria-hidden='true' />
        </Chevron>
      </Trigger>
      <RadixSelect.Portal>
        <Panel position='popper' align='start' sideOffset={4}>
          <ScrollUp>
            <ChevronUp size={sizes.icon.sm} aria-hidden='true' />
          </ScrollUp>
          <Options>
            {options.map((option) => (
              <Option key={option.value} value={option.value} textValue={option.label}>
                {option.icon}
                <OptionLabel>
                  <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                  {option.description && <Description>{option.description}</Description>}
                </OptionLabel>
                <Indicator>
                  <Check size={sizes.icon.sm} aria-hidden='true' />
                </Indicator>
              </Option>
            ))}
          </Options>
          <ScrollDown>
            <ChevronDown size={sizes.icon.sm} aria-hidden='true' />
          </ScrollDown>
        </Panel>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  )
}

export default Select
