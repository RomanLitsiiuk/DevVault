import { useNavigate, useParams } from 'react-router-dom'
import styled from 'styled-components'

import { EnvironmentForm } from '../../features/environments/components'
import { useEnvironment } from '../../features/vault/api/queries'
import { ErrorPill } from '../../shared/components'
import { spacing, typography } from '../../styles'

const Page = styled.section`
  display: grid;
  grid-template-rows: auto 1fr;
  gap: ${spacing.l};
  min-height: 100vh;
  padding: ${spacing.xl};
`

const Title = styled.h1`
  margin: 0;
  font-size: ${typography.fontSize.xl};
`

const EditEntryPage = () => {
  const { entryId } = useParams()
  const navigate = useNavigate()
  const { data: entry, isPending, isError, refetch } = useEnvironment(entryId)

  if (isPending) return <Page role='status'>Loading environment…</Page>

  if (isError && !entry) {
    return (
      <Page>
        <ErrorPill message='Could not load environment.' onRetry={() => void refetch()} />
      </Page>
    )
  }

  if (!entry) return <Page>Environment not found.</Page>

  const { id, name, label, type, variables } = entry

  return (
    <Page>
      <Title>Edit environment</Title>
      <EnvironmentForm
        key={id}
        initialValues={{ name, label, type: type ?? 'custom', variables }}
        onCancel={() => void navigate(`/vault/${id}`, { replace: true })}
        submitLabel='Save changes'
      />
    </Page>
  )
}

export default EditEntryPage
