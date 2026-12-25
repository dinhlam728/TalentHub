import { parsePageParam } from '../../../shared/pagination/pageParam'
import { APPLICATION_STATUS_LABELS, APPLICATIONS_PAGE_SIZE } from '../constants/applicationConstants'
import type { ApplicationStatus } from '../types/applicationTypes'

export function parseApplicationPage(raw: string | null) {
  return parsePageParam(raw, APPLICATIONS_PAGE_SIZE)
}

export function parsePositiveId(raw: string | null | undefined) {
  if (!raw || !/^\d+$/.test(raw)) return null
  const id = Number(raw)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

export function parseApplicationStatus(raw: string | null) {
  return raw && Object.hasOwn(APPLICATION_STATUS_LABELS, raw) ? raw as ApplicationStatus : undefined
}

export function canWithdraw(status: ApplicationStatus) {
  return status === 'APPLIED' || status === 'SCREENING' || status === 'INTERVIEW'
}
