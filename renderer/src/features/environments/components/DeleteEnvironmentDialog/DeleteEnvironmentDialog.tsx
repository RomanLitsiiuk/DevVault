import { useRef } from 'react'

import { Button, Modal, ModalActions } from '../../../../shared/components'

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
        <ModalActions>
          <Button ref={cancelRef} type='button' onClick={close} disabled={pending}>
            Cancel
          </Button>
          <Button type='button' $variant='danger' onClick={onConfirm} disabled={pending}>
            {pending ? 'Deleting…' : 'Delete environment'}
          </Button>
        </ModalActions>
      )}
    </Modal>
  )
}

export default DeleteEnvironmentDialog
