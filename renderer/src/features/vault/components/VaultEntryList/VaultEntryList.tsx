import { useMemo } from 'react'
import { NavLink } from 'react-router-dom'
import styled from 'styled-components'

import { VirtualizedList } from '../../../../shared/components'
import { colors, radii, spacing } from '../../../../styles'
import { EnvironmentTypeIcon } from '../../../environments/components'
import { useEnvironments } from '../../api/queries'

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

const VaultEntryList = ({ search }: { search: string }) => {
  const { data: environments, isPending, isError, refetch } = useEnvironments()

  const query = search.trim().toLowerCase()

  const items = useMemo(
    () =>
      environments?.filter(
        ({ name, label }) =>
          name.toLowerCase().includes(query) || label.toLowerCase().includes(query)
      ) ?? [],
    [environments, query]
  )

  return (
    <VirtualizedList
      key={query}
      items={items}
      getItemId={({ id }) => id}
      estimatedItemHeight={68}
      loading={isPending}
      loadingMessage='Loading environments…'
      emptyMessage={query ? 'No matching environments.' : 'No environments yet.'}
      error={
        isError
          ? { message: 'Could not load environments.', onRetry: () => void refetch() }
          : undefined
      }
      renderItem={({ id, name, label, type }) => (
        <EntryLink to={`/vault/${id}`}>
          <EnvironmentTypeIcon type={type} />
          <EntryText>
            <strong>{name}</strong>
            {label && <SecondaryText>{label}</SecondaryText>}
          </EntryText>
        </EntryLink>
      )}
    />
  )
}

export default VaultEntryList
