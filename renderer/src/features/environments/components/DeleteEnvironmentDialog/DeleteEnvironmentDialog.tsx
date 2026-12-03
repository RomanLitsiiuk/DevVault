import { useRef } from 'react'
import styled from 'styled-components'

import { Button, Modal } from '../../../../shared/components'
import { spacing } from '../../../../styles'

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: ${spacing.s};
  margin-top: ${spacing.xs};
`

type Props = {
  name: string
  pending: boolean
  error?: string
  onCancel: () => void
  onConfirm: () => void
}

const DeleteEnvironmentDialog = ({ name, pending, error, onCancel, onConfirm }: Props) => {
  const cancelRef = useRef<HTMLButtonElement>(null)

  return (
    <Modal
      title='Delete environment?'
      description={
        <>
          This permanently removes <strong>{name}</strong> and all its variables.
        </>
      }
      error={error}
      busy={pending}
      initialFocusRef={cancelRef}
      onClose={onCancel}
    >
      {(close) => (
        <Actions>
          <Button ref={cancelRef} type='button' onClick={close} disabled={pending}>
            Cancel
          </Button>
          <Button type='button' $variant='danger' onClick={onConfirm} disabled={pending}>
            {pending ? 'Deleting…' : 'Delete environment'}
          </Button>
        </Actions>
      )}
    </Modal>
  )
}

export default DeleteEnvironmentDialog
