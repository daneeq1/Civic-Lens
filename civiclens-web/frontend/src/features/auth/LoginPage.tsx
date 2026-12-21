import { zodResolver } from '@hookform/resolvers/zod'
import { BriefcaseBusiness, Building2, Clock, Landmark, Lock, Mail, MapPinned, Plane, Siren, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router'
import { loginSchema } from '@civiclens/shared'
import type { SignInState } from '@/app/guards'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { Notice } from '@/components/ui/Notice'
import { showErrors } from '@/hooks/formErrors'
import { AuthPage } from '@/layouts/AuthLayout'
import { useLogin } from './api'
import { textLink } from './fields'
import { ForgotPassword } from './ForgotPassword'

const OFFICIALS: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/mp-register', label: 'MP', icon: Landmark },
  { to: '/regional-minister-register', label: 'Regional', icon: MapPinned },
  { to: '/cabinet-minister-register', label: 'Sector', icon: BriefcaseBusiness },
  { to: '/local-assembly-register', label: 'Assembly', icon: Building2 },
  { to: '/police-officer-register', label: 'Police', icon: Siren },
  { to: '/immigration-officer-register', label: 'Immigration', icon: Plane },
]

function LoginForm() {
  const login = useLogin()
  const [resetting, setResetting] = useState(false)
  const form = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })
  const { errors } = form.formState
  // The guard around this page moves on as soon as the session exists.
  const submit = form.handleSubmit((data) => login.mutate(data, { onError: (error) => showErrors(error, form.setError) }))
  return (
    <>
      <form onSubmit={(e) => void submit(e)} noValidate className="space-y-4">
        <TextField label="Email" type="email" icon={Mail} autoComplete="email" error={errors.email?.message} {...form.register('email')} />
        <TextField label="Password" type="password" icon={Lock} autoComplete="current-password" error={errors.password?.message} {...form.register('password')} />
        <div className="-mt-2 text-right">
          <button type="button" onClick={() => setResetting(true)} className={`${textLink} min-h-9 text-small`}>
            Forgot Password?
          </button>
        </div>
        <FormError message={errors.root?.message} />
        <Button type="submit" loading={login.isPending} className="w-full">
          Sign In
        </Button>
      </form>
      {resetting && <ForgotPassword email={form.getValues('email')} onClose={() => setResetting(false)} />}
    </>
  )
}

export function OfficialLinks({ title }: { title: string }) {
  return (
    <nav aria-labelledby="officials" className="border-line mt-8 border-t pt-6">
      <h2 id="officials" className="text-small font-semibold">
        {title}
      </h2>
      <p className="text-muted mb-3 text-caption">Register with the office you hold. An administrator checks every application.</p>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {OFFICIALS.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link to={to} className="border-line bg-surface hover:border-control hover:bg-hover flex min-h-17 flex-col items-center justify-center gap-1.5 rounded-control border text-label font-semibold transition-colors">
              <Icon className="text-primary size-4.5" aria-hidden />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function LoginPage() {
  const state = useLocation().state as SignInState | null
  return (
    <AuthPage title="Sign in to CivicLens" intro="Good to see you again.">
      {state?.expired && (
        <Notice tone="info" role="status" icon={Clock} title="Your session has ended" className="mb-5">
          Please sign in again. You will return to the page you were on.
        </Notice>
      )}
      <LoginForm />
      <p className="mt-5 text-center text-small">
        Don&apos;t have an account?{' '}
        <Link to="/register" className={textLink}>
          Sign Up
        </Link>
      </p>
      <OfficialLinks title="Government Official?" />
    </AuthPage>
  )
}
