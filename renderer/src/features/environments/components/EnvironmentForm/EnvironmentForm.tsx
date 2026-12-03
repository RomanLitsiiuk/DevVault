import { zodResolver } from '@hookform/resolvers/zod'
import { useId, useRef } from 'react'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { useBlocker } from 'react-router-dom'
import styled from 'styled-components'

import { Button, ErrorPill, Input, Modal, ModalActions } from '../../../../shared/components'
import { borderWidths, colors, spacing, typography } from '../../../../styles'
import EnvironmentTypeField from '../EnvironmentTypeField/EnvironmentTypeField'
import VariableField from '../VariableField/VariableField'
import { environmentFormSchema, type EnvironmentDraft } from './environmentFormSchema'

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${spacing.l};
  width: 100%;
`

const Fields = styled.fieldset`
  display: grid;
  min-width: 0;
  gap: ${spacing.l};
  margin: 0;
  padding: 0;
  border: 0;
`

const Field = styled.div`
  display: grid;
  gap: ${spacing.xs};
`

const Variables = styled.fieldset`
  display: grid;
  min-width: 0;
  gap: ${spacing.m};
  margin: 0;
  padding: 0;
  border: 0;
`

const VariablesHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${spacing.s};
`

const VariablesTitle = styled.h2`
  margin: 0;
  font-size: ${typography.fontSize.md};
  font-weight: ${typography.fontWeight.semibold};
`

const Footer = styled.footer`
  position: sticky;
  bottom: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: ${spacing.s};
  margin-top: auto;
  padding-block: ${spacing.m};
  border-top: ${borderWidths.default} solid ${colors.border.subtle};
  background: ${colors.background.canvas};
`

const emptyDraft: EnvironmentDraft = { name: '', label: '', type: 'custom', variables: [] }

type Props = {
  initialValues?: EnvironmentDraft
  onCancel: () => void
  submission: {
    label: string
    save: (draft: EnvironmentDraft) => Promise<string | undefined>
    onSaved: (id: string) => void
    pendingLabel: string
    requireChanges?: boolean
    error?: string
  }
}

const EnvironmentForm = ({ initialValues = emptyDraft, onCancel, submission }: Props) => {
  const formId = useId()

  const cancelButtonRef = useRef<HTMLButtonElement>(null)
  const keepEditingRef = useRef<HTMLButtonElement>(null)

  const allowNavigation = useRef(false)

  const {
    control,
    handleSubmit,
    register,
    reset,
    trigger,
    formState: { dirtyFields, errors, isDirty, isSubmitted, isSubmitting }
  } = useForm({
    defaultValues: initialValues,
    resolver: zodResolver(environmentFormSchema),
    mode: 'onSubmit'
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'variables' })
  const canSubmit = !isSubmitting && (!submission.requireChanges || isDirty)

  const blocker = useBlocker(() => !allowNavigation.current && isDirty)

  const save = handleSubmit(async (draft) => {
    if (submission.requireChanges && !isDirty) return

    const id = await submission.save(draft)
    if (!id) return

    allowNavigation.current = true
    submission.onSaved(id)
  })

  const resetDraft = () => {
    reset()
    cancelButtonRef.current?.focus()
  }

  return (
    <Form onSubmit={save} noValidate aria-busy={isSubmitting}>
      {submission.error && <ErrorPill message={submission.error} />}
      <Fields disabled={isSubmitting}>
        <Field>
          <label htmlFor={`${formId}-name`}>Environment name</label>
          <Input
            {...register('name', { onChange: () => trigger('name') })}
            id={`${formId}-name`}
            placeholder='e.g. Website'
            autoFocus
            error={errors.name?.message}
          />
        </Field>
        <Controller
          name='type'
          control={control}
          render={({ field }) => <EnvironmentTypeField {...field} disabled={isSubmitting} />}
        />
        <Field>
          <label htmlFor={`${formId}-label`}>Environment label (optional)</label>
          <Input
            {...register('label')}
            id={`${formId}-label`}
            placeholder='e.g. Payments service'
          />
        </Field>
        <Variables aria-labelledby={`${formId}-variables`}>
          <VariablesHeader>
            <VariablesTitle id={`${formId}-variables`}>Variables</VariablesTitle>
            <Button type='button' onClick={() => append({ name: '', value: '' })}>
              Add variable
            </Button>
          </VariablesHeader>
          {fields.map((field, index) => (
            <VariableField
              key={field.id}
              index={index}
              nameField={register(`variables.${index}.name`, {
                onChange: () => trigger('variables')
              })}
              valueField={register(`variables.${index}.value`)}
              error={
                isSubmitted || dirtyFields.variables?.[index]?.name
                  ? errors.variables?.[index]?.name?.message
                  : undefined
              }
              onRemove={() => {
                remove(index)
                void trigger('variables')
              }}
            />
          ))}
        </Variables>
      </Fields>
      <Footer>
        {isDirty && (
          <Button type='button' onClick={resetDraft} disabled={isSubmitting}>
            Reset
          </Button>
        )}
        <Button ref={cancelButtonRef} type='button' onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type='submit' disabled={!canSubmit}>
          {isSubmitting ? submission.pendingLabel : submission.label}
        </Button>
      </Footer>
      {blocker.state === 'blocked' && !isSubmitting && (
        <Modal
          title='Discard unsaved changes?'
          description='Your changes will be lost if you leave this form.'
          initialFocusRef={keepEditingRef}
          onClose={blocker.reset}
        >
          {(close) => (
            <ModalActions>
              <Button ref={keepEditingRef} type='button' onClick={close}>
                Keep editing
              </Button>
              <Button type='button' $variant='danger' onClick={blocker.proceed}>
                Discard changes
              </Button>
            </ModalActions>
          )}
        </Modal>
      )}
    </Form>
  )
}

export default EnvironmentForm
