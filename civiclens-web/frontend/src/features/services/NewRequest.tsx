import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { CIVIC_SERVICES, createServiceRequestSchema, type ServiceRequestDto } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { SelectField, TextArea } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { Modal } from '@/components/ui/Modal'
import { showErrors } from '@/hooks/formErrors'
import { toast } from '@/store/toasts'
import { useCreateRequest } from './api'

export function NewRequest({ serviceCode, onClose, onCreated }: { serviceCode: string; onClose: () => void; onCreated: (request: ServiceRequestDto) => void }) {
  const create = useCreateRequest()
  const form = useForm({ resolver: zodResolver(createServiceRequestSchema), defaultValues: { serviceCode, description: '' } })
  const { errors } = form.formState
  const submit = form.handleSubmit((data) =>
    create.mutate(data, {
      onSuccess: (request) => {
        toast.success(`Request submitted! Tracking ID: ${request.trackingCode}`)
        onCreated(request)
      },
      onError: (error) => showErrors(error, form.setError),
    }),
  )
  return (
    <Modal title="New Service Request" onClose={onClose}>
      <form onSubmit={(e) => void submit(e)} noValidate className="space-y-4">
        <SelectField data-autofocus label="Service Type" error={errors.serviceCode?.message} {...form.register('serviceCode')}>
          <option value="">Select a service</option>
          {CIVIC_SERVICES.map((s) => (
            <option key={s.code} value={s.code}>
              {s.name}
            </option>
          ))}
        </SelectField>
        <TextArea label="Description" placeholder="Describe your request..." maxLength={2000} error={errors.description?.message} {...form.register('description')} />
        <FormError message={errors.root?.message} />
        <Button type="submit" loading={create.isPending} className="w-full">
          Submit Request
        </Button>
      </form>
    </Modal>
  )
}
