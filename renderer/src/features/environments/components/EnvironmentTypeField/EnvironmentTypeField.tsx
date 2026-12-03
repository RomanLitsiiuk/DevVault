import { useId } from 'react'
import type { ControllerRenderProps } from 'react-hook-form'
import styled from 'styled-components'

import { Select } from '../../../../shared/components'
import { spacing } from '../../../../styles'
import { environmentTypeLabels, type EnvironmentType } from '../../types/environmentType'
import type { EnvironmentDraft } from '../EnvironmentForm/environmentFormSchema'
import EnvironmentTypeIcon from '../EnvironmentTypeIcon/EnvironmentTypeIcon'

const Field = styled.div`
  display: grid;
  gap: ${spacing.xs};
`

const descriptions: Record<EnvironmentType, string> = {
  production: 'Live services and production credentials',
  development: 'Local development and testing',
  staging: 'Pre-production environments',
  personal: 'Personal projects and credentials',
  infrastructure: 'Cloud services and databases',
  custom: 'General-purpose environment'
}

const options = (Object.keys(environmentTypeLabels) as EnvironmentType[]).map((value) => ({
  value,
  label: environmentTypeLabels[value],
  description: descriptions[value],
  icon: <EnvironmentTypeIcon type={value} />
}))

const EnvironmentTypeField = ({
  name,
  value,
  onChange,
  onBlur,
  ref,
  disabled
}: ControllerRenderProps<EnvironmentDraft, 'type'>) => {
  const id = useId()

  return (
    <Field>
      <label htmlFor={id}>Environment type</label>
      <Select
        id={id}
        name={name}
        value={value}
        options={options}
        onValueChange={onChange}
        onBlur={onBlur}
        ref={ref}
        disabled={disabled}
      />
    </Field>
  )
}

export default EnvironmentTypeField
