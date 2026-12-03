import { queryOptions, useQuery } from '@tanstack/react-query'

import { vaultApi } from './api'

export const environmentsQuery = queryOptions({
  queryKey: ['vault', 'environments'],
  queryFn: vaultApi.listEnvironments,
  staleTime: 30_000,
  retry: false
})

export const useEnvironments = () => useQuery(environmentsQuery)
