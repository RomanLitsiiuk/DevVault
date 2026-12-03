import { useLocation, useNavigate } from 'react-router-dom'
import styled from 'styled-components'

import { borderWidths, colors, radii, sizes, spacing, typography } from '../../styles'

const Page = styled.section`
  display: grid;
  justify-items: start;
  gap: ${spacing.l};
  padding: ${spacing.xl};
`

const Title = styled.h1`
  margin: 0;
  font-size: ${typography.fontSize.xl};
  line-height: ${typography.lineHeight.xl};
`

const CancelButton = styled.button`
  min-height: ${sizes.control.md};
  padding-inline: ${spacing.m};
  border: ${borderWidths.default} solid ${colors.border.strong};
  border-radius: ${radii.sm};
  background: ${colors.background.surface};
  color: ${colors.text.primary};
  cursor: pointer;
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
      <CancelButton type='button' onClick={cancel}>
        Cancel
      </CancelButton>
    </Page>
  )
}

export default CreateEntryPage
