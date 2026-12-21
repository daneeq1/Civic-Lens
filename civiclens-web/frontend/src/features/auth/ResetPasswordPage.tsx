import { zodResolver } from '@hookform/resolvers/zod'
import { Lock } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { resetPasswordSchema } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { Notice } from '@/components/ui/Notice'
import { showErrors } from '@/hooks/formErrors'
import { switchUser } from '@/app/queryClient'
import { AuthPage } from '@/layouts/AuthLayout'
import { toast } from '@/store/toasts'
import { useResetPassword } from './api'
import { useConfirmPassword } from './fields'

export function ResetPasswordPage() {
  // After the "#", so the token never reaches a server log.
  const [token] = useState(() => new URLSearchParams(location.hash.slice(1)).get('token') ?? '')
  const navigate = useNavigate()
  const reset = useResetPassword()
  const confirm = useConfirmPassword()
  const form = useForm({ resolver: zodResolver(resetPasswordSchema), defaultValues: { token, password: '' } })
  const { errors } = form.formState
  const submit = form.handleSubmit((data) => {
    if (!confirm.check(data.password)) return
    reset.mutate(data, {
      onSuccess: () => {
        // The server ended every session of this account.
        switchUser(null)
        toast.success('Your password was changed. Please sign in.')
        void navigate('/login', { replace: true })
      },
      onError: (error) => showErrors(error, form.setError),
    })
  })
  return (
    <AuthPage back title="Reset Password" intro="Choose a new password. Your other devices will be signed out.">
      {token ? (
        <form onSubmit={(e) => void submit(e)} noValidate className="space-y-4">
          <TextField label="New Password" type="password" icon={Lock} autoComplete="new-password" hint="At least 8 characters" error={errors.password?.message} {...form.register('password')} />
          {confirm.field}
          <FormError message={errors.root?.message ?? errors.token?.message} />
          <Button type="submit" loading={reset.isPending} className="w-full">
            Change Password
          </Button>
        </form>
      ) : (
        <Notice tone="warning" title="This link does not work">
          It is incomplete. Please open the full link from the email, or ask for a new one on the{' '}
          <Link to="/login" className="font-semibold underline underline-offset-2">
            sign-in page
          </Link>
          .
        </Notice>
      )}
    </AuthPage>
  )
}
