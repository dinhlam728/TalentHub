import type { Job } from '../types/jobTypes'

const salaryFormatter = new Intl.NumberFormat('vi-VN')

export function isJobExpired(job: Job) {
  return job.status === 'PUBLISHED' && job.deadlineAt !== null && Date.parse(job.deadlineAt) <= Date.now()
}

export function formatSalaryRange(min: number | null, max: number | null) {
  if (min !== null && max !== null) {
    return `${salaryFormatter.format(min)} – ${salaryFormatter.format(max)} VND/month`
  }
  if (min !== null) {
    return `From ${salaryFormatter.format(min)} VND/month`
  }
  if (max !== null) {
    return `Up to ${salaryFormatter.format(max)} VND/month`
  }
  return 'Not specified'
}
