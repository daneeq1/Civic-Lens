import { zodResolver } from '@hookform/resolvers/zod'
import { Mail } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { forgotPasswordSchema } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { Modal } from '@/components/ui/Modal'
import { showErrors } from '@/hooks/formErrors'
import { toast } from '@/store/toasts'
import { useForgotPassword } from './api'

export function ForgotPassword({ email, onClose }: { email: string; onClose: () => void }) {
  const send = useForgotPassword()
  const form = useForm({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email } })
  const { errors } = form.formState
  const submit = form.handleSubmit((data) =>
    send.mutate(data, {
      onSuccess: () => {
        toast.success('If an account uses this address, a password reset link was sent to it.')
        onClose()
      },
      onError: (error) => showErrors(error, form.setError),
    }),
  )
  return (
    <Modal title="Reset Password" onClose={onClose}>
      <form onSubmit={(e) => void submit(e)} noValidate className="space-y-4">
        <p className="text-muted text-small">Enter your email address and we&apos;ll send you a link to reset your password.</p>
        <TextField data-autofocus label="Email" type="email" icon={Mail} autoComplete="email" error={errors.email?.message} {...form.register('email')} />
        <FormError message={errors.root?.message} />
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={send.isPending}>
            Send
          </Button>
        </div>
      </form>
    </Modal>
  )
}
