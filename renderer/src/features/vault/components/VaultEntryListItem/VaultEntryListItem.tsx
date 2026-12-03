import { Ellipsis, Pencil, Trash2 } from 'lucide-react'
import { useId, useRef } from 'react'
import { Link, NavLink } from 'react-router-dom'
import styled, { css } from 'styled-components'

import { Button } from '../../../../shared/components'
import { borderWidths, colors, radii, shadows, sizes, spacing } from '../../../../styles'
import { EnvironmentTypeIcon } from '../../../environments/components'
import type { EnvironmentSummary } from '../../api/api'

const Row = styled.div`
  position: relative;
`

const EntryLink = styled(NavLink)`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: ${spacing.s};
  padding: ${spacing.m};
  padding-inline-end: calc(${sizes.control.sm} + 2 * ${spacing.s});
  border-radius: ${radii.sm};
  color: ${colors.text.primary};
  text-decoration: none;
  overflow-wrap: anywhere;

  &:hover {
    background: ${colors.background.hover};
  }

  &[aria-current='page'] {
    background: ${colors.background.selected};
    color: ${colors.text.accent};
  }
`

const EntryText = styled.span`
  display: grid;
  gap: ${spacing.xs};
`

const SecondaryText = styled.span`
  color: ${colors.text.secondary};
`

const Trigger = styled(Button)`
  position: absolute;
  inset-block-start: 50%;
  inset-inline-end: ${spacing.s};
  width: ${sizes.control.sm};
  min-height: ${sizes.control.sm};
  padding: 0;
  border-color: transparent;
  background: transparent;
  color: ${colors.text.secondary};
  transform: translateY(-50%);

  &:hover,
  &:has(+ :popover-open) {
    background: ${colors.background.hover};
    color: ${colors.text.primary};
  }
`

const Actions = styled.div`
  position: fixed;
  inset: auto;
  position-area: bottom span-left;
  position-try-fallbacks: flip-block;
  position-visibility: anchors-visible;
  width: max-content;
  min-width: 128px;
  margin: ${spacing.xs} 0;
  padding: ${spacing.xs};
  border: ${borderWidths.default} solid ${colors.border.default};
  border-radius: ${radii.md};
  background: ${colors.background.elevated};
  color: ${colors.text.primary};
  box-shadow: ${shadows.lg};

  &:popover-open {
    display: grid;
    gap: ${spacing.xs};
  }
`

const actionStyle = css`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: ${spacing.s};
  min-height: ${sizes.control.sm};
  padding-inline: ${spacing.s};
  border-color: transparent;
  border-radius: ${radii.sm};
  background: transparent;
`

const EditAction = styled(Link)`
  ${actionStyle}
  color: inherit;
  text-decoration: none;

  &:hover {
    background: ${colors.background.hover};
  }
`

const DeleteAction = styled(Button)`
  ${actionStyle}
`

type Props = {
  entry: EnvironmentSummary
  onDelete: (entry: EnvironmentSummary) => void
}

const VaultEntryListItem = ({ entry, onDelete }: Props) => {
  const { id, name, label, type } = entry
  const actionsId = useId()
  const actionsRef = useRef<HTMLDivElement>(null)

  const closeActions = () => actionsRef.current?.hidePopover()

  return (
    <Row>
      <EntryLink to={`/vault/${id}`}>
        <EnvironmentTypeIcon type={type} />
        <EntryText>
          <strong>{name}</strong>
          {label && <SecondaryText>{label}</SecondaryText>}
        </EntryText>
      </EntryLink>
      <Trigger type='button' aria-label={`Actions for ${name}`} popoverTarget={actionsId}>
        <Ellipsis size={sizes.icon.sm} aria-hidden='true' />
      </Trigger>
      <Actions ref={actionsRef} id={actionsId} popover='auto'>
        <EditAction to={`/vault/${id}/edit`} onClick={closeActions}>
          <Pencil size={sizes.icon.sm} aria-hidden='true' />
          Edit
        </EditAction>
        <DeleteAction
          type='button'
          $variant='danger'
          onClick={() => {
            closeActions()
            onDelete(entry)
          }}
        >
          <Trash2 size={sizes.icon.sm} aria-hidden='true' />
          Delete
        </DeleteAction>
      </Actions>
    </Row>
  )
}

export default VaultEntryListItem
