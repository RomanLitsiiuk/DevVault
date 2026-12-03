import { Search } from 'lucide-react'
import { useId, useState } from 'react'
import styled from 'styled-components'

import { Input } from '../../../../shared/components'
import { borderWidths, colors, radii, sizes, spacing, typography } from '../../../../styles'
import EnvironmentVariableListItem from '../EnvironmentVariableListItem/EnvironmentVariableListItem'

const Section = styled.section`
  display: grid;
  gap: ${spacing.m};
  margin-top: ${spacing.xl};
  container-type: inline-size;
`

const Title = styled.h2`
  margin: 0;
  font-size: ${typography.fontSize.lg};
  font-weight: ${typography.fontWeight.semibold};
`

const Panel = styled.div`
  --variable-columns: minmax(0, 2fr) minmax(0, 3fr);

  overflow: hidden;
  border: ${borderWidths.default} solid ${colors.border.default};
  border-radius: ${radii.md};

  @container (max-width: 420px) {
    --variable-columns: minmax(0, 1fr);
  }
`

const ColumnHeaders = styled.div`
  display: grid;
  grid-template-columns: var(--variable-columns);
  gap: ${spacing.m};
  padding: ${spacing.s} ${spacing.m};
  border-bottom: ${borderWidths.default} solid ${colors.border.default};
  background: ${colors.background.sidebar};
  color: ${colors.text.secondary};
  font-size: ${typography.fontSize.sm};
  font-weight: ${typography.fontWeight.medium};

  @container (max-width: 420px) {
    display: none;
  }
`

const List = styled.dl`
  margin: 0;
`

const EmptyMessage = styled.p`
  margin: 0;
  color: ${colors.text.secondary};
`

type Props = {
  variables: { name: string; value: string }[]
}

const EnvironmentVariableList = ({ variables }: Props) => {
  const headingId = useId()
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  const matches = variables.filter(({ name }) => name.toLowerCase().includes(query))

  return (
    <Section aria-labelledby={headingId}>
      <Title id={headingId}>Variables</Title>
      {variables.length > 0 && (
        <Input
          type='search'
          aria-label='Search variables'
          placeholder='Search variables…'
          leadingIcon={<Search size={sizes.icon.sm} />}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      )}
      {matches.length > 0 ? (
        <Panel>
          <ColumnHeaders aria-hidden='true'>
            <span>Name</span>
            <span>Value</span>
          </ColumnHeaders>
          <List>
            {matches.map(({ name, value }) => (
              <EnvironmentVariableListItem key={name} name={name} value={value} />
            ))}
          </List>
        </Panel>
      ) : (
        <EmptyMessage role='status'>
          {variables.length
            ? 'No variables match your search.'
            : 'No variables in this environment.'}
        </EmptyMessage>
      )}
    </Section>
  )
}

export default EnvironmentVariableList
