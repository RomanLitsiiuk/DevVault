import { useLocation, useNavigate } from 'react-router-dom'
import styled from 'styled-components'

import { EnvironmentForm } from '../../features/environments/components'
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
      <EnvironmentForm onCancel={cancel} />
    </Page>
  )
}

export default CreateEntryPage
