import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect, type PropsWithChildren } from 'react'

import { vaultQueryKey } from '../../features/vault/api/queries'

const queryClient = new QueryClient()

const QueryProvider = ({ children }: PropsWithChildren) => {
  useEffect(() => {
    const refreshVault = async () => {
      await queryClient.cancelQueries({ queryKey: vaultQueryKey, type: 'active' })
      await queryClient.invalidateQueries({ queryKey: vaultQueryKey, refetchType: 'active' })
    }

    return window.vault?.onChanged?.(() => void refreshVault())
  }, [])

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}

export default QueryProvider
