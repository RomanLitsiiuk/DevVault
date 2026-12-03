import type { EnvironmentDraft } from '../../environments/components/EnvironmentForm/environmentFormSchema'

export type EnvironmentSummary = {
  id: string
  name: string
  label: string
  createdAt: number | null
}

declare global {
  interface Window {
    vault?: {
      listEnvironments: () => Promise<EnvironmentSummary[]>
      createEnvironment: (draft: EnvironmentDraft) => Promise<EnvironmentSummary>
    }
  }
}

const getVault = () => {
  if (!window.vault) throw new Error('Vault storage is unavailable outside the desktop app.')

  return window.vault
}

export const vaultApi = {
  listEnvironments: () => getVault().listEnvironments(),
  createEnvironment: (draft: EnvironmentDraft) => getVault().createEnvironment(draft)
}
