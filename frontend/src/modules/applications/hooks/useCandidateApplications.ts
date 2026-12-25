import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getApiError } from '../../../shared/api/client'
import { useSession } from '../../auth/stores/session'
import {
  getCandidateApplication,
  listCandidateApplications,
  submitApplication,
  withdrawApplication,
} from '../api/candidateApplicationsApi'
import { APPLICATIONS_PAGE_SIZE } from '../constants/applicationConstants'

const listsKey = (revision: number) => ['candidate', 'applications', revision, 'list'] as const
const detailKey = (revision: number, id: number) => ['candidate', 'applications', revision, 'detail', id] as const

export function useCandidateApplications(page: number) {
  const revision = useSession((state) => state.revision)
  return useQuery({
    queryKey: [...listsKey(revision), page],
    queryFn: ({ signal }) => listCandidateApplications(page, APPLICATIONS_PAGE_SIZE, signal),
    retry: false,
  })
}

export function useCandidateApplication(id: number) {
  const revision = useSession((state) => state.revision)
  return useQuery({
    queryKey: detailKey(revision, id),
    queryFn: ({ signal }) => getCandidateApplication(id, signal),
    retry: false,
  })
}

export function useSubmitApplication(jobId: number) {
  const revision = useSession((state) => state.revision)
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (cvUrl: string) => submitApplication(jobId, cvUrl),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: listsKey(revision) }),
  })
}

export function useWithdrawApplication(id: number) {
  const revision = useSession((state) => state.revision)
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => withdrawApplication(id),
    onSettled: async (_data, error) => {
      const code = getApiError(error)?.code
      if (error && code !== 'INVALID_APPLICATION_STATE' && code !== 'APPLICATION_NOT_FOUND') return
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: listsKey(revision) }),
        queryClient.invalidateQueries({ queryKey: detailKey(revision, id), exact: true }),
      ])
    },
  })
}
