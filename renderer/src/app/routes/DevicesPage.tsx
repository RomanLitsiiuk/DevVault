import { useState } from 'react'
import styled from 'styled-components'

import { JoinVaultDialog, LinkDeviceDialog } from '../../features/devices/components'
import { useEnvironments } from '../../features/vault/api/queries'
import { Button } from '../../shared/components'
import { colors, spacing, typography } from '../../styles'

const Page = styled.section`
  display: grid;
  gap: ${spacing.m};
  padding: ${spacing.xl};
`

const Title = styled.h1`
  margin: 0;
  font-size: ${typography.fontSize.xl};
`

const Description = styled.p`
  margin: 0;
  color: ${colors.text.secondary};
`

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${spacing.s};
`

const JoinButton = styled(Button)`
  &:disabled {
    opacity: 0.6;
  }
`

const DevicesPage = () => {
  const [dialog, setDialog] = useState<'link' | 'join'>()
  const { data: environments } = useEnvironments()
  const hasEnvironments = Boolean(environments?.length)
  const closeDialog = () => setDialog(undefined)

  return (
    <Page>
      <Title>Devices</Title>
      <Description>Keep your vault up to date across your devices.</Description>
      <Actions>
        <Button type='button' $variant='submit' onClick={() => setDialog('link')}>
          Link a device
        </Button>
        <JoinButton
          type='button'
          disabled={hasEnvironments}
          aria-describedby={hasEnvironments ? 'join-vault-availability' : undefined}
          onClick={() => setDialog('join')}
        >
          Join a vault
        </JoinButton>
      </Actions>
      {hasEnvironments && (
        <Description id='join-vault-availability'>
          To join another vault, use a device with an empty local vault.
        </Description>
      )}
      {dialog === 'link' && <LinkDeviceDialog onClose={closeDialog} />}
      {dialog === 'join' && <JoinVaultDialog onClose={closeDialog} />}
    </Page>
  )
}

export default DevicesPage
