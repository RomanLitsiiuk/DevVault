import { useParams } from 'react-router-dom'
import styled from 'styled-components'

import { useEnvironments } from '../../features/vault/api/queries'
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

  const { data: entries, isPending, isError } = useEnvironments()

  const entry = entries?.find(({ id }) => id === entryId)

  if (!entry) {
    return (
      <Page>
        {isPending
          ? 'Loading environment…'
          : isError
            ? 'Could not load environment.'
            : 'Environment not found.'}
      </Page>
    )
  }

  return (
    <Page>
      <Title>{entry.name}</Title>
      {entry.label && <Label>{entry.label}</Label>}
    </Page>
  )
}

export default EntryDetailsPage
