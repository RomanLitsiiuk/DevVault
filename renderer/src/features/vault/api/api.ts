import type { EnvironmentDraft } from '../../environments/components/EnvironmentForm/environmentFormSchema'
import type { EnvironmentType } from '../../environments/types/environmentType'

export type EnvironmentSummary = {
  id: string
  name: string
  label: string
  type: EnvironmentType
  createdAt: number | null
}

type EnvironmentDetails = EnvironmentSummary & Pick<EnvironmentDraft, 'variables'>

type CreateEnvironment = { id: string; draft: EnvironmentDraft }

export class CreateConflictError extends Error {}

declare global {
  interface Window {
    vault?: {
      listEnvironments: () => Promise<EnvironmentSummary[]>
      getEnvironment: (entryId: string) => Promise<EnvironmentDetails | null>
      createEnvironment: (
        request: CreateEnvironment
      ) => Promise<EnvironmentSummary | { conflict: true }>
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
  createEnvironment: async (request: CreateEnvironment) => {
    const result = await getVault().createEnvironment(request)
    if ('conflict' in result) throw new CreateConflictError()

    return result
  }
}
