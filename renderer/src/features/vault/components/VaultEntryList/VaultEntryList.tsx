import { useMemo, useState } from 'react'
import { useMatch, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { VirtualizedList } from '../../../../shared/components'
import { DeleteEnvironmentDialog } from '../../../environments/components'
import type { EnvironmentSummary } from '../../api/api'
import { useDeleteEnvironment } from '../../api/mutations'
import { useEnvironments } from '../../api/queries'
import VaultEntryListItem from '../VaultEntryListItem/VaultEntryListItem'

const getEnvironmentId = ({ id }: EnvironmentSummary) => id

const VaultEntryList = ({ search }: { search: string }) => {
  const navigate = useNavigate()
  const currentEntryId = useMatch('/vault/:entryId/*')?.params.entryId
  const [entryToDelete, setEntryToDelete] = useState<EnvironmentSummary>()
  const { data: environments, isPending, isError, refetch } = useEnvironments()
  const deleteEnvironment = useDeleteEnvironment()

  const query = search.trim().toLowerCase()

  const items = useMemo(
    () =>
      environments?.filter(
        ({ name, label }) =>
          name.toLowerCase().includes(query) || label.toLowerCase().includes(query)
      ) ?? [],
    [environments, query]
  )

  const closeDelete = () => {
    deleteEnvironment.reset()
    setEntryToDelete(undefined)
  }

  const remove = async (id: string) => {
    try {
      await deleteEnvironment.mutateAsync(id)
    } catch {
      return
    }

    closeDelete()
    toast.success('Environment deleted')
    if (id === currentEntryId) void navigate('/vault', { replace: true })
  }

  return (
    <>
      <VirtualizedList
        key={query}
        items={items}
        getItemId={getEnvironmentId}
        estimatedItemHeight={68}
        loading={isPending}
        loadingMessage='Loading environments…'
        emptyMessage={query ? 'No matching environments.' : 'No environments yet.'}
        error={
          isError
            ? { message: 'Could not load environments.', onRetry: () => void refetch() }
            : undefined
        }
        renderItem={(entry) => <VaultEntryListItem entry={entry} onDelete={setEntryToDelete} />}
      />
      {entryToDelete && (
        <DeleteEnvironmentDialog
          name={entryToDelete.name}
          pending={deleteEnvironment.isPending}
          error={
            deleteEnvironment.isError ? 'Could not delete the environment. Try again.' : undefined
          }
          onCancel={closeDelete}
          onConfirm={() => void remove(entryToDelete.id)}
        />
      )}
    </>
  )
}

export default VaultEntryList
