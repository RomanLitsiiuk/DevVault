import { X } from 'lucide-react'
import { useEffect, useId, useRef, type MouseEvent, type ReactNode, type RefObject } from 'react'
import styled from 'styled-components'

import { borderWidths, colors, radii, shadows, sizes, spacing, typography } from '../../../styles'
import Button from '../Button/Button'
import ErrorPill from '../ErrorPill/ErrorPill'

const Dialog = styled.dialog`
  width: min(440px, calc(100% - ${spacing.xxl}));
  padding: ${spacing.xl};
  border: ${borderWidths.default} solid ${colors.border.default};
  border-radius: ${radii.lg};
  background: ${colors.background.sidebar};
  color: ${colors.text.primary};
  box-shadow: ${shadows.lg};
  overflow-wrap: anywhere;

  &::backdrop {
    background: rgb(0 0 0 / 55%);
  }
`

const Content = styled.div`
  display: grid;
  gap: ${spacing.m};
`

const TitleBar = styled.header`
  display: flex;
  align-items: start;
  justify-content: space-between;
  gap: ${spacing.s};
`

const Title = styled.h2`
  margin: 0;
  font-size: ${typography.fontSize.lg};
`

const Description = styled.div`
  margin: 0;
  color: ${colors.text.secondary};
`

export const ModalActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: ${spacing.s};
  margin-top: ${spacing.xs};
`

const CloseButton = styled(Button)`
  display: grid;
  flex: none;
  place-items: center;
  width: ${sizes.control.sm};
  min-height: ${sizes.control.sm};
  padding: 0;
  border-color: transparent;
  background: transparent;
  color: ${colors.text.secondary};

  &:hover:not(:disabled) {
    background: ${colors.background.hover};
  }
`

const isBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
  if (event.target !== event.currentTarget) return false

  const { top, right, bottom, left } = event.currentTarget.getBoundingClientRect()
  return (
    event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom
  )
}

type Props = {
  title: string
  description?: ReactNode
  error?: string
  busy?: boolean
  initialFocusRef?: RefObject<HTMLElement | null>
  onClose: () => void
  children: (close: () => void) => ReactNode
}

const Modal = ({
  title,
  description,
  error,
  busy = false,
  initialFocusRef,
  onClose,
  children
}: Props) => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pressedBackdrop = useRef(false)
  const id = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    initialFocusRef?.current?.focus()
    return () => dialog?.close()
  }, [initialFocusRef])

  const close = () => {
    if (busy) return

    dialogRef.current?.close()
    onClose()
  }

  return (
    <Dialog
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      aria-busy={busy}
      onPointerDown={(event) => {
        pressedBackdrop.current = event.button === 0 && isBackdrop(event)
      }}
      onClick={(event) => {
        if (pressedBackdrop.current && isBackdrop(event)) close()
        pressedBackdrop.current = false
      }}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
    >
      <Content>
        <TitleBar>
          <Title id={`${id}-title`}>{title}</Title>
          <CloseButton type='button' aria-label='Close dialog' onClick={close} disabled={busy}>
            <X size={sizes.icon.sm} aria-hidden='true' />
          </CloseButton>
        </TitleBar>
        {error && <ErrorPill message={error} />}
        {description && <Description id={`${id}-description`}>{description}</Description>}
        {children(close)}
      </Content>
    </Dialog>
  )
}

export default Modal
