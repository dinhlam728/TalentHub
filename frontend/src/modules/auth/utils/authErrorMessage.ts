import { getApiError } from '../../../shared/api/client'

export function authErrorMessage(error: unknown) {
  switch (getApiError(error)?.code) {
    case 'INVALID_CREDENTIALS':
      return 'Email or password is incorrect.'
    case 'EMAIL_ALREADY_REGISTERED':
      return 'An account already exists for this email.'
    case 'VALIDATION_ERROR':
      return 'Check your email and password and try again.'
    default:
      return 'Could not complete the request. Please try again.'
  }
}
