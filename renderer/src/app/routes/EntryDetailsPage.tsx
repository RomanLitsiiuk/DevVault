import { useParams } from 'react-router-dom'
import styled from 'styled-components'

import { EnvironmentVariableList } from '../../features/environments/components'
import { useEnvironment } from '../../features/vault/api/queries'
import { ErrorPill } from '../../shared/components'
import { colors, spacing, typography } from '../../styles'

const Page = styled.section`
  padding: ${spacing.xl};
`

const Title = styled.h1`
  margin: 0;
  font-size: ${typography.fontSize.xl};
`

const Label = styled.p`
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
      <Title>{entry.name}</Title>
      {entry.label && <Label>{entry.label}</Label>}
      <EnvironmentVariableList names={entry.variables.map(({ name }) => name)} />
    </Page>
  )
}

export default EntryDetailsPage
