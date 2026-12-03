import { useQuery } from '@tanstack/react-query'
import { Copy, Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'
import { toast } from 'sonner'
import styled from 'styled-components'

import { Button, Input, Modal, ModalActions } from '../../../../shared/components'
import { colors, sizes, spacing } from '../../../../styles'
import { vaultQueryKey } from '../../../vault/api/queries'
import { devicesApi, type Invitation as DeviceInvitation } from '../../api/api'

const Notice = styled.p`
  margin: 0;
  color: ${colors.feedback.warning.foreground};
`

const Invitation = styled.div`
  display: grid;
  gap: ${spacing.xs};
`

const InvitationControl = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: ${spacing.s};
`

const LinkDeviceDialog = ({ onClose }: { onClose: () => void }) => {
  const inviteId = useId()

  const [invite, setInvite] = useState<DeviceInvitation>()
  const [revealed, setRevealed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const { data: inviteActive } = useQuery({
    queryKey: [...vaultQueryKey, 'invitation', invite?.id],
    queryFn: () => (invite ? devicesApi.hasInvite(invite.id) : false),
    enabled: Boolean(invite),
    retry: false,
    networkMode: 'always'
  })
  const activeInvite = inviteActive === false ? undefined : invite
  const inactiveMessage = 'This invitation has been used or revoked.'

  const createInvite = async () => {
    setBusy(true)
    setError('')

    try {
      const created = await devicesApi.createInvite()
      setInvite(created ?? undefined)
      setRevealed(false)
      if (!created) setError(inactiveMessage)
    } catch {
      setError('Could not create an invitation. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const copy = async () => {
    if (!activeInvite) return

    setError('')

    try {
      if (!(await devicesApi.hasInvite(activeInvite.id))) {
        setInvite(undefined)
        setError(inactiveMessage)
        return
      }

      await navigator.clipboard.writeText(activeInvite.code)

      toast.success('Invitation copied')
    } catch {
      setError('Could not copy the invitation. Try again.')
    }
  }

  const revoke = async () => {
    if (!activeInvite) return

    setBusy(true)
    setError('')

    try {
      const revoked = await devicesApi.revokeInvite(activeInvite.id)

      setInvite(undefined)
      setRevealed(false)

      if (revoked) toast.success('Invitation revoked')
      else setError(inactiveMessage)
    } catch {
      setError('Could not revoke the invitation. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const RevealIcon = revealed ? EyeOff : Eye

  return (
    <Modal
      title='Link a device'
      description='On your other device, open Devices, select Join a vault, and paste the invitation.'
      error={error}
      busy={busy}
      onClose={onClose}
    >
      {() => (
        <>
          {invite && !activeInvite && <div role='status'>{inactiveMessage}</div>}
          {activeInvite && (
            <Invitation>
              <label htmlFor={inviteId}>Invitation code</label>
              <InvitationControl>
                <Input
                  id={inviteId}
                  type={revealed ? 'text' : 'password'}
                  autoComplete='off'
                  spellCheck={false}
                  value={activeInvite.code}
                  readOnly
                />
                <Button
                  type='button'
                  aria-label={revealed ? 'Hide invitation code' : 'Reveal invitation code'}
                  aria-controls={inviteId}
                  onClick={() => setRevealed((previous) => !previous)}
                >
                  <RevealIcon size={sizes.icon.sm} aria-hidden='true' />
                </Button>
              </InvitationControl>
            </Invitation>
          )}
          <Notice>Share the invitation privately. It grants access to your entire vault.</Notice>
          <ModalActions>
            {activeInvite ? (
              <>
                <Button type='button' onClick={() => void revoke()} disabled={busy}>
                  Revoke invitation
                </Button>
                <Button type='button' $variant='submit' onClick={() => void copy()} disabled={busy}>
                  <Copy size={sizes.icon.sm} aria-hidden='true' />
                  Copy invitation
                </Button>
              </>
            ) : (
              <Button
                type='button'
                $variant='submit'
                onClick={() => void createInvite()}
                disabled={busy}
              >
                {busy ? 'Creating…' : 'Create invitation'}
              </Button>
            )}
          </ModalActions>
        </>
      )}
    </Modal>
  )
}

export default LinkDeviceDialog
