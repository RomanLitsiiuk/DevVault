import { useMutation, useQueryClient } from '@tanstack/react-query'

import { vaultApi } from './api'
import { environmentQuery, environmentsQuery } from './queries'

export const useCreateEnvironment = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: vaultApi.createEnvironment,
    networkMode: 'always',
    gcTime: 0,
    retry: false,
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: environmentsQuery.queryKey })
    },
    onSuccess: async (created) => {
      const { queryKey } = environmentsQuery
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(queryKey, (entries) => [
        ...(entries?.filter(({ id }) => id !== created.id) ?? []),
        created
      ])
      void queryClient.invalidateQueries({ queryKey })
    }
  })
}

export const useUpdateEnvironment = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: vaultApi.updateEnvironment,
    networkMode: 'always',
    gcTime: 0,
    retry: false,
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: environmentsQuery.queryKey })
    },
    onSuccess: async ({ updatedAt, ...summary }, { draft }) => {
      const listKey = environmentsQuery.queryKey
      const detailsKey = environmentQuery(summary.id).queryKey

      await Promise.all([
        queryClient.cancelQueries({ queryKey: listKey }),
        queryClient.cancelQueries({ queryKey: detailsKey })
      ])

      queryClient.setQueryData(listKey, (entries) =>
        entries?.map((entry) => (entry.id === summary.id ? summary : entry))
      )

      queryClient.setQueryData(detailsKey, () => ({
        ...summary,
        updatedAt,
        variables: draft.variables
      }))
      void queryClient.invalidateQueries({ queryKey: listKey })
    }
  })
}

export const useDeleteEnvironment = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: vaultApi.deleteEnvironment,
    networkMode: 'always',
    retry: false,
    onSuccess: async (_result, id) => {
      const listKey = environmentsQuery.queryKey
      const detailsKey = environmentQuery(id).queryKey

      await Promise.all([
        queryClient.cancelQueries({ queryKey: listKey }),
        queryClient.cancelQueries({ queryKey: detailsKey })
      ])

      queryClient.setQueryData(listKey, (entries) => entries?.filter((entry) => entry.id !== id))
      queryClient.removeQueries({ queryKey: detailsKey })
      void queryClient.invalidateQueries({ queryKey: listKey })
    }
  })
}
