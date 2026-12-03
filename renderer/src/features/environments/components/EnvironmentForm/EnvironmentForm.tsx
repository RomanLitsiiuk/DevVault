import { zodResolver } from '@hookform/resolvers/zod'
import { useId, useRef } from 'react'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { useBlocker } from 'react-router-dom'
import styled from 'styled-components'

import { Button, ErrorPill, Input } from '../../../../shared/components'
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

const SubmitButton = styled(Button)`
  border-color: ${colors.accent.default};
  background: ${colors.accent.default};
  color: ${colors.text.inverse};

  &:hover:not(:disabled) {
    background: ${colors.accent.hover};
  }

  &:disabled {
    border-color: ${colors.border.default};
    background: ${colors.background.surface};
    color: ${colors.text.secondary};
    cursor: default;
  }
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
        {blocker.state === 'blocked' ? (
          <>
            <span role='status'>Discard unsaved changes?</span>
            <Button type='button' onClick={blocker.reset}>
              Keep editing
            </Button>
            <Button type='button' onClick={blocker.proceed} disabled={isSubmitting}>
              Discard changes
            </Button>
          </>
        ) : (
          <>
            {isDirty && (
              <Button type='button' onClick={resetDraft} disabled={isSubmitting}>
                Reset
              </Button>
            )}
            <Button ref={cancelButtonRef} type='button' onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </Button>
            <SubmitButton type='submit' disabled={!canSubmit}>
              {isSubmitting ? submission.pendingLabel : submission.label}
            </SubmitButton>
          </>
        )}
      </Footer>
    </Form>
  )
}

export default EnvironmentForm
