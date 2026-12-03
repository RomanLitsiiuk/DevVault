import { useMutation, useQueryClient } from '@tanstack/react-query'

import { vaultApi } from './api'
import { environmentsQuery } from './queries'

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
