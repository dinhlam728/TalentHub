import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getApiError } from '../../shared/api/client'
import { useSession } from '../auth/session'
import { APPLICATIONS_PAGE_SIZE } from './applicationTypes'
import {
  getRecruiterApplication,
  listRecruiterApplications,
  updateRecruiterApplicationStatus,
} from './recruiterApplicationsApi'
import type { RecruiterApplicationFilters } from './recruiterApplicationsApi'
import type { RecruiterTargetStatus } from './applicationTypes'

const listsKey = (revision: number) => ['recruiter', 'applications', revision, 'list'] as const
const detailKey = (revision: number, id: number) => ['recruiter', 'applications', revision, 'detail', id] as const

export function useRecruiterApplications(page: number, filters: RecruiterApplicationFilters) {
  const revision = useSession((state) => state.revision)
  return useQuery({
    queryKey: [...listsKey(revision), page, filters],
    queryFn: ({ signal }) => listRecruiterApplications(page, APPLICATIONS_PAGE_SIZE, filters, signal),
    retry: false,
  })
}

export function useRecruiterApplication(id: number) {
  const revision = useSession((state) => state.revision)
  return useQuery({
    queryKey: detailKey(revision, id),
    queryFn: ({ signal }) => getRecruiterApplication(id, signal),
    retry: false,
  })
}

export function useUpdateRecruiterApplicationStatus(id: number) {
  const revision = useSession((state) => state.revision)
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (status: RecruiterTargetStatus) => updateRecruiterApplicationStatus(id, status),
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
