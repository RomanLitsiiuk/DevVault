import { useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import styled from 'styled-components'

import { EnvironmentForm } from '../../features/environments/components'
import type { EnvironmentDraft } from '../../features/environments/components/EnvironmentForm/environmentFormSchema'
import { CreateConflictError } from '../../features/vault/api/api'
import { useCreateEnvironment } from '../../features/vault/api/mutations'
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
  line-height: ${typography.lineHeight.xl};
`

const CreateEntryPage = () => {
  const { state } = useLocation()
  const navigate = useNavigate()
  const entryId = useRef<string>(null)

  const createEnvironment = useCreateEnvironment()

  const submit = async (draft: EnvironmentDraft) => {
    entryId.current ??= crypto.randomUUID()

    try {
      const entry = await createEnvironment.mutateAsync({ id: entryId.current, draft })
      return entry.id
    } catch {
      return undefined
    }
  }

  const cancel = () => {
    if (state?.returnToPrevious === true) {
      void navigate(-1)
      return
    }

    void navigate('/vault', { replace: true })
  }

  return (
    <Page>
      <Title>Create environment</Title>
      <EnvironmentForm
        onCancel={cancel}
        submission={{
          label: 'Create',
          save: submit,
          onSaved: (id) => void navigate(`/vault/${id}`, { replace: true }),
          pendingLabel: 'Creating…',
          error:
            createEnvironment.error instanceof CreateConflictError
              ? 'This environment was already saved. These edits are still in your draft.'
              : createEnvironment.isError
                ? 'Could not confirm the save. Your draft is still here. You can retry.'
                : undefined
        }}
      />
    </Page>
  )
}

export default CreateEntryPage
