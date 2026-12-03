import { useId, useRef, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import styled from 'styled-components'

import { Button, Input, Modal, ModalActions } from '../../../../shared/components'
import { colors, spacing } from '../../../../styles'
import { devicesApi, type JoinStatus } from '../../api/api'

const Form = styled.form`
  display: grid;
  gap: ${spacing.m};
`

const Field = styled.label`
  display: grid;
  gap: ${spacing.xs};
`

const Status = styled.p`
  margin: 0;
  color: ${colors.text.secondary};
`

const joinErrors: Record<Exclude<JoinStatus, 'linked' | 'canceled'>, string> = {
  'invalid-code': 'Check the invitation code and try again.',
  'already-linked': 'This installation has already joined a vault.',
  'not-empty': 'Use an empty local vault to join another vault.',
  'read-only': 'Use an invitation with edit access.',
  busy: 'A pairing attempt is already in progress.',
  timeout: 'The connection timed out. Ask for a new invitation and keep that device online.',
  failed: 'Could not join the vault. Check the invitation and try again.'
}

const JoinVaultDialog = ({ onClose }: { onClose: () => void }) => {
  const inputRef = useRef<HTMLInputElement>(null)

  const inputId = useId()

  const [invite, setInvite] = useState('')

  const [attemptId, setAttemptId] = useState<string>()

  const [canceling, setCanceling] = useState(false)

  const [error, setError] = useState('')

  const join = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const code = invite.trim()

    if (!code || attemptId) return

    const id = crypto.randomUUID()

    setAttemptId(id)
    setError('')

    try {
      const { status } = await devicesApi.join({ id, invite: code })

      if (status === 'linked') {
        toast.success('Device linked')
        onClose()
      } else if (status === 'canceled') {
        toast.info('Stopped joining on this device', {
          description: 'If the invitation was accepted, request a new code before trying again.'
        })
        onClose()
      } else {
        setError(joinErrors[status])
      }
    } catch {
      setError(joinErrors.failed)
    } finally {
      setAttemptId(undefined)
      setCanceling(false)
    }
  }

  const cancel = async () => {
    if (!attemptId) return

    setCanceling(true)
    setError('')

    try {
      if (!(await devicesApi.cancelJoin(attemptId))) {
        setError('The join is finishing. Wait for the result.')
        setCanceling(false)
      }
    } catch {
      setError('Could not cancel pairing. Try again.')
      setCanceling(false)
    }
  }

  return (
    <Modal
      title='Join a vault'
      description='Paste an invitation and keep the inviting device running and connected.'
      error={error}
      busy={Boolean(attemptId)}
      initialFocusRef={inputRef}
      onClose={onClose}
    >
      {(close) => (
        <Form onSubmit={(event) => void join(event)}>
          <Field htmlFor={inputId}>
            Invitation code
            <Input
              id={inputId}
              ref={inputRef}
              type='password'
              autoComplete='off'
              value={invite}
              onChange={(event) => setInvite(event.target.value)}
              disabled={Boolean(attemptId)}
            />
          </Field>
          {attemptId && <Status role='status'>{canceling ? 'Canceling…' : 'Connecting…'}</Status>}
          <ModalActions>
            <Button
              type='button'
              disabled={canceling}
              onClick={attemptId ? () => void cancel() : close}
            >
              {attemptId ? 'Stop joining' : 'Cancel'}
            </Button>
            <Button type='submit' disabled={!invite.trim() || Boolean(attemptId)}>
              Join vault
            </Button>
          </ModalActions>
        </Form>
      )}
    </Modal>
  )
}

export default JoinVaultDialog
