import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { DEPARTMENTS, ISSUE_STATUSES, STATUS_LABELS, updateStatusSchema, type IssueDetailDto } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { SelectField, TextArea, TextField } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { Section } from '@/components/ui/Layout'
import { showErrors } from '@/hooks/formErrors'
import { toast } from '@/store/toasts'
import { useUpdateStatus } from './api'

/** Shown to officials who are responsible for the issue. */
export function StatusForm({ issue }: { issue: IssueDetailDto }) {
  const update = useUpdateStatus(issue.id)
  const form = useForm({
    resolver: zodResolver(updateStatusSchema),
    values: {
      status: issue.status,
      department: issue.department,
      assignedTo: issue.assignedTo ?? '',
      resolutionNotes: issue.resolutionNotes ?? '',
    },
  })
  const { errors } = form.formState
  const submit = form.handleSubmit((data) =>
    update.mutate(data, {
      onSuccess: () => toast.success('Issue updated'),
      onError: (error) => showErrors(error, form.setError),
    }),
  )
  return (
    <Section title="Manage Issue" subtitle="You are responsible for this issue">
      <form onSubmit={(e) => void submit(e)} noValidate className="card border-secondary/50 space-y-4 p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SelectField label="Status" error={errors.status?.message} {...form.register('status')}>
            {ISSUE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </SelectField>
          <SelectField label="Department" error={errors.department?.message} {...form.register('department')}>
            {Object.entries(DEPARTMENTS).map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </SelectField>
        </div>
        <TextField label="Assigned to" placeholder="Person or team" error={errors.assignedTo?.message} {...form.register('assignedTo')} />
        <TextArea label="Resolution notes" rows={3} error={errors.resolutionNotes?.message} {...form.register('resolutionNotes')} />
        <FormError message={errors.root?.message} />
        <Button type="submit" variant="secondary" loading={update.isPending}>
          Update Issue
        </Button>
      </form>
    </Section>
  )
}
