import { zodResolver } from '@hookform/resolvers/zod'
import { Send } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import {
  CATEGORY_LABELS, ISSUE_CATEGORIES, LIMITS, createIssueSchema, getRegionForConstituency, normalizeRegion, type CreateIssueData,
} from '@civiclens/shared'
import { ConstituencySelector } from '@/components/ConstituencySelector'
import { Button } from '@/components/ui/Button'
import { SelectField, Switch, TextArea, TextField } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { FormPart } from '@/components/ui/FormPart'
import { Page } from '@/components/ui/Layout'
import { LeaveDialog } from '@/components/ui/Modal'
import { showErrors } from '@/hooks/formErrors'
import type { Point } from '@/hooks/useGeolocation'
import { useUser } from '@/hooks/useSession'
import { useUnsavedWarning } from '@/hooks/useUnsavedWarning'
import { api } from '@/services/api'
import { toast } from '@/store/toasts'
import { useCreateIssue } from './api'
import { LocationPicker } from './LocationPicker'
import { PhotoPicker } from './PhotoPicker'
import { ResponsibleOfficials } from './ResponsibleOfficials'

interface ReportForm {
  category: string
  title: string
  description: string
  region: string
  constituency: string
  latitude: number
  longitude: number
  address: string
  district: string
  isAnonymous: boolean
}
const LOCATION_REQUIRED = 'Location is required. Please enable location services or choose the place on the map.'

function useReportForm() {
  const user = useUser()
  const region = normalizeRegion(user.region) ?? ''
  const constituency = user.constituency && getRegionForConstituency(user.constituency) === region ? user.constituency : ''
  return useForm<ReportForm, unknown, CreateIssueData>({
    resolver: zodResolver(createIssueSchema) as never,
    defaultValues: { category: '', title: '', description: '', region, constituency, address: '', district: '', isAnonymous: false },
  })
}

/** Fills in the address when the server has a geocoder, unless the reporter typed one. */
function useSetPoint(form: ReturnType<typeof useReportForm>) {
  return useCallback(
    async (point: Point) => {
      const options = { shouldValidate: form.formState.isSubmitted, shouldDirty: true }
      form.setValue('latitude', point.latitude, options)
      form.setValue('longitude', point.longitude, options)
      // The district of the previous place would be wrong here.
      form.setValue('district', '')
      const place = await api
        .get<{ address: string | null; district: string | null }>('/geocode/reverse', { ...point })
        // The address is only a convenience: the coordinates are already known.
        .catch(() => null)
      if (!place || form.getValues('latitude') !== point.latitude || form.getValues('longitude') !== point.longitude) return
      form.setValue('district', place.district ?? '')
      if (place.address && !form.getFieldState('address').isDirty) form.setValue('address', place.address)
    },
    [form],
  )
}

const VALIDATE = (form: ReturnType<typeof useReportForm>) => ({ shouldValidate: form.formState.isSubmitted, shouldDirty: true })

export function ReportPage() {
  const user = useUser()
  const navigate = useNavigate()
  const create = useCreateIssue()
  const [photos, setPhotos] = useState<File[]>([])
  const sent = useRef(false)
  const form = useReportForm()
  const setPoint = useSetPoint(form)
  const { errors } = form.formState
  const { region, constituency, category, title, latitude, longitude, description, isAnonymous } = useWatch({ control: form.control })
  // Only what was written or photographed counts; place and region are filled in by themselves.
  const blocker = useUnsavedWarning(!create.isSuccess && !!(title || description || photos.length))
  const point = latitude === undefined || longitude === undefined ? null : { latitude, longitude }
  const submit = form.handleSubmit((data) =>
    create.mutate({ data, photos }, { onError: (error) => showErrors(error, form.setError) }),
  )
  const created = create.data
  useEffect(() => {
    if (!created || sent.current) return
    sent.current = true
    toast.success('Issue reported successfully!')
    void navigate(`/issues/${created.id}`, { replace: true })
  }, [created, navigate])
  const onPick = useCallback((p: Point) => void setPoint(p), [setPoint])
  return (
    <Page back width="wide" title="Report Issue" subtitle="Fields with a star are needed.">
      <form onSubmit={(e) => void submit(e)} noValidate className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-x-8">
        <div className="space-y-5">
          <FormPart number={1} title="What is the problem?" text="A clear title helps others to find and support it.">
            <SelectField label="Category *" error={errors.category?.message} {...form.register('category')}>
              <option value="">Select a category</option>
              {ISSUE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </SelectField>
            <TextField label="Issue Title *" placeholder="Brief description of the issue" maxLength={LIMITS.maxTitle} error={errors.title?.message} {...form.register('title')} />
            <TextArea
              label="Description *"
              placeholder="Provide detailed information about the issue"
              rows={5}
              maxLength={LIMITS.maxDescription}
              hint={`${description?.length ?? 0} of ${LIMITS.maxDescription} characters`}
              error={errors.description?.message}
              {...form.register('description')}
            />
          </FormPart>
          <FormPart number={2} title="Where is it?" text="Region and constituency decide who is responsible.">
            <ConstituencySelector
              region={region ?? ''}
              constituency={constituency ?? ''}
              errors={{ region: errors.region?.message, constituency: errors.constituency?.message }}
              onChange={(place) => {
                form.setValue('region', place.region, VALIDATE(form))
                form.setValue('constituency', place.constituency, VALIDATE(form))
              }}
            />
            <LocationPicker
              point={point}
              region={region ?? ''}
              auto={user.preferences.locationSharing}
              onPick={onPick}
              error={point ? (errors.latitude?.message ?? errors.longitude?.message) : errors.latitude && LOCATION_REQUIRED}
            />
            <TextField label="Address or landmark (optional)" maxLength={300} error={errors.address?.message} {...form.register('address')} />
          </FormPart>
          <FormPart number={3} title="Photos and privacy" text="Photos show officials what to expect.">
            <PhotoPicker photos={photos} onChange={setPhotos} />
            <div className="border-line border-t pt-2">
              <Switch label="Report Anonymously" description="Your name will not be shown publicly" checked={isAnonymous ?? false} onChange={(on) => form.setValue('isAnonymous', on)} />
            </div>
          </FormPart>
        </div>
        <div className="space-y-5 lg:sticky lg:top-22">
          <ResponsibleOfficials region={region ?? ''} constituency={constituency ?? ''} category={category ?? ''} />
          <FormError message={errors.root?.message} />
          <Button type="submit" variant="secondary" icon={Send} loading={create.isPending} className="w-full">
            Submit Report
          </Button>
        </div>
      </form>
      <LeaveDialog blocker={blocker} />
    </Page>
  )
}
