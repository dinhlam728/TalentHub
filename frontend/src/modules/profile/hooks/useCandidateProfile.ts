import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSession } from '../../auth/stores/session'
import { getCandidateProfile, listSkills, saveCandidateProfile } from '../api/candidateProfileApi'

export const SKILLS_PAGE_SIZE = 20

const profileKey = (revision: number) => ['candidate', 'profile', revision] as const

export function useCandidateProfile() {
  const revision = useSession((state) => state.revision)
  return useQuery({
    queryKey: profileKey(revision),
    queryFn: ({ signal }) => getCandidateProfile(signal),
    retry: false,
  })
}

export function useSaveCandidateProfile() {
  const revision = useSession((state) => state.revision)
  const queryClient = useQueryClient()
  const queryKey = profileKey(revision)

  return useMutation({
    mutationFn: saveCandidateProfile,
    onSuccess: async (profile) => {
      await queryClient.cancelQueries({ queryKey, exact: true })
      if (useSession.getState().revision === revision) {
        queryClient.setQueryData(queryKey, profile)
      }
    },
  })
}

export function useProfileSkills(page: number) {
  const revision = useSession((state) => state.revision)
  return useQuery({
    queryKey: ['candidate', 'skills', revision, page],
    queryFn: ({ signal }) => listSkills(page, SKILLS_PAGE_SIZE, signal),
    retry: false,
  })
}
