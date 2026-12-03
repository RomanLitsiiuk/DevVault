import { Clock, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import styled from 'styled-components'

import {
  DeleteEnvironmentDialog,
  EnvironmentTypeIcon,
  EnvironmentVariableList
} from '../../features/environments/components'
import { environmentTypeColors } from '../../features/environments/constants/environmentTypeColors'
import { environmentTypeLabels } from '../../features/environments/types/environmentType'
import { useDeleteEnvironment } from '../../features/vault/api/mutations'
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

const HeaderActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: ${spacing.s};
`

const EditLink = styled(Button)`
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
  const navigate = useNavigate()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const { data: entry, isPending, isError, refetch } = useEnvironment(entryId)
  const deleteEnvironment = useDeleteEnvironment()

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

  const remove = async () => {
    try {
      await deleteEnvironment.mutateAsync(entry.id)
    } catch {
      return
    }

    toast.success('Environment deleted')
    void navigate('/vault', { replace: true })
  }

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
        <HeaderActions>
          <EditLink as={Link} to='edit'>
            <Pencil size={sizes.icon.sm} aria-hidden='true' />
            Edit
          </EditLink>
          <Button type='button' $variant='danger' onClick={() => setConfirmDelete(true)}>
            <Trash2 size={sizes.icon.sm} aria-hidden='true' />
            Delete
          </Button>
        </HeaderActions>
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
      <EnvironmentVariableList key={entry.id} entryId={entry.id} variables={entry.variables} />
      {confirmDelete && (
        <DeleteEnvironmentDialog
          name={entry.name}
          pending={deleteEnvironment.isPending}
          error={
            deleteEnvironment.isError ? 'Could not delete the environment. Try again.' : undefined
          }
          onCancel={() => {
            deleteEnvironment.reset()
            setConfirmDelete(false)
          }}
          onConfirm={() => void remove()}
        />
      )}
    </Page>
  )
}

export default EntryDetailsPage
