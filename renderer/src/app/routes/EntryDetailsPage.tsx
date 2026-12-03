import { useParams } from 'react-router-dom'
import styled from 'styled-components'

import {
  EnvironmentTypeIcon,
  EnvironmentVariableList
} from '../../features/environments/components'
import { environmentTypes } from '../../features/environments/environmentTypes'
import { useEnvironment } from '../../features/vault/api/queries'
import { ErrorPill } from '../../shared/components'
import { colors, spacing, typography } from '../../styles'

const Page = styled.section`
  padding: ${spacing.xl};
`

const Heading = styled.header`
  display: flex;
  align-items: center;
  gap: ${spacing.m};
`

const Title = styled.h1`
  margin: 0;
  font-size: ${typography.fontSize.xl};
`

const Label = styled.p`
  margin: 0;
  color: ${colors.text.secondary};
`

const EntryDetailsPage = () => {
  const { entryId } = useParams()

  const { data: entry, isPending, isError, refetch } = useEnvironment(entryId)

  if (isPending) return <Page role='status'>Loading environment…</Page>

  if (isError && !entry) {
    return (
      <Page>
        <ErrorPill message='Could not load environment.' onRetry={() => void refetch()} />
      </Page>
    )
  }

  if (!entry) {
    return <Page>Environment not found.</Page>
  }

  return (
    <Page>
      <Heading>
        <EnvironmentTypeIcon type={entry.type} />
        <div>
          <Title>{entry.name}</Title>
          <Label>
            {environmentTypes[entry.type ?? 'custom']}
            {entry.label && ` · ${entry.label}`}
          </Label>
        </div>
      </Heading>
      <EnvironmentVariableList key={entry.id} variables={entry.variables} />
    </Page>
  )
}

export default EntryDetailsPage
