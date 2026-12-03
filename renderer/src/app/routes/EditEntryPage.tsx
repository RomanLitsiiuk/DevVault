import { Link } from 'react-router-dom'
import styled from 'styled-components'

import { colors, spacing, typography } from '../../styles'

const Page = styled.section`
  display: grid;
  justify-items: start;
  gap: ${spacing.l};
  padding: ${spacing.xl};
`

const Title = styled.h1`
  margin: 0;
  font-size: ${typography.fontSize.xl};
`

const BackLink = styled(Link)`
  color: ${colors.text.accent};
`

const EditEntryPage = () => (
  <Page>
    <Title>Edit environment</Title>
    <BackLink to='..' relative='path' replace>
      Back to details
    </BackLink>
  </Page>
)

export default EditEntryPage
