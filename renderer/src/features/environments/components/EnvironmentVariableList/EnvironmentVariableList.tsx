import { useId } from 'react'
import styled from 'styled-components'

import { colors, spacing, typography } from '../../../../styles'
import EnvironmentVariableListItem from '../EnvironmentVariableListItem/EnvironmentVariableListItem'

const Section = styled.section`
  display: grid;
  gap: ${spacing.m};
  margin-top: ${spacing.xl};
`

const Title = styled.h2`
  margin: 0;
  font-size: ${typography.fontSize.md};
  font-weight: ${typography.fontWeight.semibold};
`

const List = styled.dl`
  display: grid;
  gap: ${spacing.s};
  margin: 0;
`

const EmptyMessage = styled.p`
  margin: 0;
  color: ${colors.text.secondary};
`

type Props = {
  variables: { name: string; value: string }[]
}

const EnvironmentVariableList = ({ variables }: Props) => {
  const headingId = useId()

  return (
    <Section aria-labelledby={headingId}>
      <Title id={headingId}>Variables</Title>
      {variables.length ? (
        <List>
          {variables.map(({ name, value }) => (
            <EnvironmentVariableListItem key={name} name={name} value={value} />
          ))}
        </List>
      ) : (
        <EmptyMessage>No variables in this environment.</EmptyMessage>
      )}
    </Section>
  )
}

export default EnvironmentVariableList
