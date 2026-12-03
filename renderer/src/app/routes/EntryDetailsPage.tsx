import { Clock, Pencil } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import styled from 'styled-components'

import {
  EnvironmentTypeIcon,
  EnvironmentVariableList
} from '../../features/environments/components'
import { environmentTypeColors } from '../../features/environments/constants/environmentTypeColors'
import { environmentTypeLabels } from '../../features/environments/types/environmentType'
import { useEnvironment } from '../../features/vault/api/queries'
import { Button, ErrorPill, Pill } from '../../shared/components'
import { borderWidths, colors, sizes, spacing, typography } from '../../styles'

const Page = styled.section`
  padding: ${spacing.xl};
`

const Heading = styled.header`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
  gap: ${spacing.m} ${spacing.l};
  padding-bottom: ${spacing.xl};
  border-bottom: ${borderWidths.default} solid ${colors.border.default};
  overflow-wrap: anywhere;
`

const Identity = styled.div`
  display: flex;
  align-items: center;
  gap: ${spacing.m};
`

const Title = styled.h1`
  margin: 0;
  font-size: ${typography.fontSize.xl};
`

const Label = styled.p`
  margin: ${spacing.xs} 0 0;
  color: ${colors.text.secondary};
`

const EditLink = styled(Button)`
  display: inline-flex;
  align-items: center;
  gap: ${spacing.xs};
  text-decoration: none;

  &:hover {
    background: ${colors.background.hover};
  }
`

const Metadata = styled.div`
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${spacing.xs} ${spacing.m};
  color: ${colors.text.secondary};
  font-size: ${typography.fontSize.sm};
`

const Updated = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${spacing.xs};
`

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

const EntryDetailsPage = () => {
  const { entryId } = useParams()

  const { data: entry, isPending, isError, refetch } = useEnvironment(entryId)

  if (isPending) return <Page role='status'>Loading environment…</Page>

  if (isError && !entry) {
    return (
      <Page>
        <ErrorPill message='Could not load environment.' onRetry={() => void refetch()} />
      </Page>
    )
  }

  if (!entry) {
    return <Page>Environment not found.</Page>
  }

  const timestamp = entry.updatedAt ?? entry.createdAt
  const updatedAt = timestamp === null ? null : new Date(timestamp)
  const count = entry.variables.length
  const type = entry.type ?? 'custom'

  return (
    <Page>
      <Heading>
        <Identity>
          <EnvironmentTypeIcon type={type} size='lg' />
          <div>
            <Title>{entry.name}</Title>
            {entry.label && <Label>{entry.label}</Label>}
          </div>
        </Identity>
        <EditLink as={Link} to='edit'>
          <Pencil size={sizes.icon.sm} aria-hidden='true' />
          Edit
        </EditLink>
        <Metadata>
          <Pill color={environmentTypeColors[type]}>{environmentTypeLabels[type]}</Pill>
          <Updated>
            <Clock size={sizes.icon.xs} aria-hidden='true' />
            {updatedAt ? (
              <span>
                Updated{' '}
                <time dateTime={updatedAt.toISOString()}>{dateFormat.format(updatedAt)}</time>
              </span>
            ) : (
              'Last updated unknown'
            )}
          </Updated>
          <span>
            {count} {count === 1 ? 'variable' : 'variables'}
          </span>
        </Metadata>
      </Heading>
      <EnvironmentVariableList key={entry.id} variables={entry.variables} />
    </Page>
  )
}

export default EntryDetailsPage
