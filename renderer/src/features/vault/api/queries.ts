import { queryOptions, useQuery } from '@tanstack/react-query'

import { vaultApi, type EnvironmentSummary } from './api'

export const vaultQueryKey = ['vault'] as const

const sortEnvironments = (entries: EnvironmentSummary[]) =>
  [...entries].sort(
    (left, right) =>
      (right.createdAt ?? 0) - (left.createdAt ?? 0) || left.id.localeCompare(right.id)
  )

export const environmentsQuery = queryOptions({
  queryKey: [...vaultQueryKey, 'environments'],
  queryFn: vaultApi.listEnvironments,
  select: sortEnvironments,
  staleTime: 30_000,
  networkMode: 'always',
  retry: false
})

export const useEnvironments = () => useQuery(environmentsQuery)

export const environmentQuery = (entryId: string | undefined) =>
  queryOptions({
    queryKey: [...vaultQueryKey, 'environment', entryId],
    queryFn: () => (entryId ? vaultApi.getEnvironment(entryId) : null),
    gcTime: 0,
    networkMode: 'always',
    retry: false
  })

export const useEnvironment = (entryId: string | undefined) => useQuery(environmentQuery(entryId))
