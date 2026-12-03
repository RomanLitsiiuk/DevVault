import type { EnvironmentDraft } from '../../environments/components/EnvironmentForm/environmentFormSchema'
import type { EnvironmentType } from '../../environments/types/environmentType'

export type EnvironmentSummary = {
  id: string
  name: string
  label: string
  type: EnvironmentType
  createdAt: number | null
}

type EnvironmentRevision = EnvironmentSummary & { updatedAt: number | null }

export type EnvironmentDetails = EnvironmentRevision & Pick<EnvironmentDraft, 'variables'>

type CreateEnvironment = { id: string; draft: EnvironmentDraft }
type UpdateEnvironment = CreateEnvironment & { expectedUpdatedAt: number | null }
type UpdateFailure = 'missing' | 'conflict'
type EnvironmentExportResult =
  { status: 'saved' | 'canceled' | 'missing' } | { status: 'unsupported-value'; name: string }

export class CreateConflictError extends Error {}

export class UpdateEnvironmentError extends Error {
  constructor(reason: UpdateFailure) {
    super(
      reason === 'missing'
        ? 'This environment was removed. Your edits are still here.'
        : 'This environment changed since you opened it. Your edits are still here.'
    )
  }
}

declare global {
  interface Window {
    vault?: {
      listEnvironments: () => Promise<EnvironmentSummary[]>
      getEnvironment: (entryId: string) => Promise<EnvironmentDetails | null>
      deleteEnvironment: (entryId: string) => Promise<void>
      exportEnvironment: (entryId: string) => Promise<EnvironmentExportResult>
      onChanged: (listener: () => void) => () => void
      createEnvironment: (
        request: CreateEnvironment
      ) => Promise<EnvironmentSummary | { conflict: true }>
      updateEnvironment: (
        request: UpdateEnvironment
      ) => Promise<EnvironmentRevision | { error: UpdateFailure }>
    }
  }
}

const getVault = () => {
  if (!window.vault) throw new Error('Vault storage is unavailable outside the desktop app.')

  return window.vault
}

export const vaultApi = {
  listEnvironments: () => getVault().listEnvironments(),
  getEnvironment: (entryId: string) => getVault().getEnvironment(entryId),
  deleteEnvironment: (entryId: string) => getVault().deleteEnvironment(entryId),
  exportEnvironment: (entryId: string) => getVault().exportEnvironment(entryId),
  createEnvironment: async (request: CreateEnvironment) => {
    const result = await getVault().createEnvironment(request)
    if ('conflict' in result) throw new CreateConflictError()

    return result
  },
  updateEnvironment: async (request: UpdateEnvironment) => {
    const result = await getVault().updateEnvironment(request)
    if ('error' in result) throw new UpdateEnvironmentError(result.error)

    return result
  }
}
