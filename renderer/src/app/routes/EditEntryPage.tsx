import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import styled from 'styled-components'

import { EnvironmentForm } from '../../features/environments/components'
import type { EnvironmentDraft } from '../../features/environments/components/EnvironmentForm/environmentFormSchema'
import { UpdateEnvironmentError, type EnvironmentDetails } from '../../features/vault/api/api'
import { useUpdateEnvironment } from '../../features/vault/api/mutations'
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

const EditEnvironment = ({ entryId }: { entryId?: string }) => {
  const navigate = useNavigate()
  const { data: entry, isPending, isError, refetch } = useEnvironment(entryId)
  const updateEnvironment = useUpdateEnvironment()
  const [snapshot, setSnapshot] = useState<EnvironmentDetails>()

  if (!snapshot && entry) setSnapshot(entry)

  const initialEntry = snapshot ?? entry

  if (!initialEntry && isPending) return <Page role='status'>Loading environment…</Page>

  if (isError && !initialEntry) {
    return (
      <Page>
        <ErrorPill message='Could not load environment.' onRetry={() => void refetch()} />
      </Page>
    )
  }

  if (!initialEntry) return <Page>Environment not found.</Page>

  const { id, name, label, type, variables, updatedAt } = initialEntry

  const submit = async (draft: EnvironmentDraft) => {
    try {
      const saved = await updateEnvironment.mutateAsync({
        id,
        draft,
        expectedUpdatedAt: updatedAt ?? null
      })
      return saved.id
    } catch {
      return undefined
    }
  }

  return (
    <Page>
      <Title>Edit environment</Title>
      <EnvironmentForm
        initialValues={{ name, label, type: type ?? 'custom', variables }}
        onCancel={() => void navigate(`/vault/${id}`, { replace: true })}
        submission={{
          label: 'Save changes',
          pendingLabel: 'Saving…',
          requireChanges: true,
          save: submit,
          onSaved: (savedId) => {
            toast.success('Environment updated')
            void navigate(`/vault/${savedId}`, { replace: true })
          },
          error:
            updateEnvironment.error instanceof UpdateEnvironmentError
              ? updateEnvironment.error.message
              : updateEnvironment.isError
                ? 'Could not confirm the save. Your edits are still here. You can retry.'
                : undefined
        }}
      />
    </Page>
  )
}

const EditEntryPage = () => {
  const { entryId } = useParams()
  return <EditEnvironment key={entryId} entryId={entryId} />
}

export default EditEntryPage
