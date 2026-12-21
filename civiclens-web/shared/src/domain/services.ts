/** Ported from lib/features/dashboard/screens/service_tracking_screen.dart. */
export const SERVICE_STATUSES = ['submitted', 'processing', 'under_review', 'completed'] as const
export type ServiceStatus = (typeof SERVICE_STATUSES)[number]

export const SERVICE_STATUS_LABELS: Record<ServiceStatus, string> = {
  submitted: 'Submitted',
  processing: 'Processing',
  under_review: 'Under Review',
  completed: 'Completed',
}
export const SERVICE_STEPS = ['Submitted', 'Processing', 'Review', 'Completed'] as const

/** Steps before this index are complete; the step at this index is current. */
export function serviceStepIndex(status: string): number {
  const i = SERVICE_STATUSES.indexOf(status as ServiceStatus)
  return i === -1 ? 0 : i + 1
}

export interface CivicService {
  code: string
  name: string
  duration: string
  type: 'Permit' | 'Request' | 'Complaint'
  department: string
  icon: string
}

export const CIVIC_SERVICES: readonly CivicService[] = [
  { code: 'building_permit', name: 'Building Permits', duration: '5-10 days', type: 'Permit', department: 'Physical Planning', icon: 'building' },
  { code: 'business_registration', name: 'Business Registration', duration: '3-5 days', type: 'Request', department: 'Business Registration', icon: 'store' },
  { code: 'birth_certificate', name: 'Birth Certificate', duration: '1-3 days', type: 'Request', department: 'Births & Deaths Registry', icon: 'baby' },
  { code: 'property_tax', name: 'Property Tax', duration: 'Instant', type: 'Request', department: 'Finance', icon: 'landmark' },
  { code: 'waste_collection', name: 'Waste Collection', duration: '2-4 hours', type: 'Request', department: 'Sanitation', icon: 'trash' },
  { code: 'street_naming', name: 'Street Naming', duration: '7-14 days', type: 'Request', department: 'Physical Planning', icon: 'signpost' },
  { code: 'drainage_request', name: 'Drainage Request', duration: '5-7 days', type: 'Request', department: 'Works', icon: 'waves' },
  { code: 'public_events_permit', name: 'Public Events Permit', duration: '3-5 days', type: 'Permit', department: 'Public Safety', icon: 'calendar' },
  { code: 'other', name: 'Other', duration: 'Varies', type: 'Request', department: 'General Administration', icon: 'file' },
]

export function getCivicService(code: string): CivicService | undefined {
  return CIVIC_SERVICES.find((s) => s.code === code)
}
