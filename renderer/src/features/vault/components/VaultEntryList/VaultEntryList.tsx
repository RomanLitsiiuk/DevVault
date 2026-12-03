import { NavLink } from 'react-router-dom'
import styled from 'styled-components'

import { Button } from '../../../../shared/components'
import { colors, radii, spacing } from '../../../../styles'
import { EnvironmentTypeIcon } from '../../../environments/components'
import { useEnvironments } from '../../api/queries'

const List = styled.ul`
  display: grid;
  gap: ${spacing.xs};
  margin: 0;
  padding: 0;
  list-style: none;
`

const EntryLink = styled(NavLink)`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: ${spacing.s};
  padding: ${spacing.m};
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

const ListArea = styled.div`
  display: grid;
  align-content: start;
  gap: ${spacing.s};
  padding-block-end: ${spacing.l};
  padding-inline: ${spacing.l};
  overflow-y: auto;
  overscroll-behavior-y: contain;
`

const VaultEntryList = ({ search }: { search: string }) => {
  const { data: environments, isPending, isError, refetch } = useEnvironments()

  const query = search.trim().toLowerCase()

  const items = environments?.filter(
    ({ name, label }) => name.toLowerCase().includes(query) || label.toLowerCase().includes(query)
  )

  return (
    <ListArea>
      {isPending && <SecondaryText role='status'>Loading environments…</SecondaryText>}
      {isError && (
        <>
          <SecondaryText role='status'>Could not load environments.</SecondaryText>
          <Button type='button' onClick={() => void refetch()}>
            Retry
          </Button>
        </>
      )}
      {items && (
        <List>
          {items.map(({ id, name, label, type }) => (
            <li key={id}>
              <EntryLink to={`/vault/${id}`}>
                <EnvironmentTypeIcon type={type} />
                <EntryText>
                  <strong>{name}</strong>
                  {label && <SecondaryText>{label}</SecondaryText>}
                </EntryText>
              </EntryLink>
            </li>
          ))}
        </List>
      )}
      {!isError && items?.length === 0 && (
        <SecondaryText>
          {query ? 'No matching environments.' : 'No environments yet.'}
        </SecondaryText>
      )}
    </ListArea>
  )
}

export default VaultEntryList
