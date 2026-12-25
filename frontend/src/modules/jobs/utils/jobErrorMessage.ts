import { getApiError } from '../../../shared/api/client'

export function jobErrorMessage(error: unknown, fallback = 'Could not complete the request. Please try again.') {
  const apiError = getApiError(error)
  switch (apiError?.code) {
    case 'JOB_NOT_FOUND':
      return 'Job posting was not found.'
    case 'JOB_NOT_READY':
      return 'Complete all required fields and set a future deadline before publishing.'
    case 'INVALID_JOB_STATE':
      return 'The current job status does not allow this action.'
    case 'VALIDATION_ERROR':
      return 'Check the highlighted fields and try again.'
    case 'FORBIDDEN':
      return 'You do not have permission to manage this job posting.'
    default:
      return fallback
  }
}
