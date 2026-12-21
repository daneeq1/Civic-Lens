import { zodResolver } from '@hookform/resolvers/zod'
import { Lock, Mail, MapPin, Phone, UserRound } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { REGION_NAMES, registerSchema, shortRegionName, type RegisterData, type RegisterInput } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { Checkbox, SelectField, TextField } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { showErrors } from '@/hooks/formErrors'
import { AuthPage } from '@/layouts/AuthLayout'
import { useRegister } from './api'
import { TermsLinks, textLink, useConfirmPassword } from './fields'
import { OfficialLinks } from './LoginPage'

type CitizenInput = Extract<RegisterInput, { role: 'citizen' }>

export function RegisterPage() {
  const create = useRegister()
  const confirm = useConfirmPassword()
  const form = useForm<CitizenInput, unknown, RegisterData>({
    resolver: zodResolver(registerSchema) as never,
    defaultValues: { role: 'citizen', displayName: '', email: '', phoneNumber: '', region: '', password: '' },
  })
  const { errors } = form.formState
  const submit = form.handleSubmit(
    (data) => {
      if (confirm.check(form.getValues('password')))
        create.mutate(data as RegisterInput, { onError: (error) => showErrors(error, form.setError) })
    },
    () => void confirm.check(form.getValues('password')),
  )
  return (
    <AuthPage back title="Create Account" intro="Report issues, follow them and engage with your community.">
      <form onSubmit={(e) => void submit(e)} noValidate className="space-y-4">
        <TextField label="Full Name" icon={UserRound} autoComplete="name" error={errors.displayName?.message} {...form.register('displayName')} />
        <TextField label="Email" type="email" icon={Mail} autoComplete="email" error={errors.email?.message} {...form.register('email')} />
        <TextField label="Phone Number (optional)" type="tel" icon={Phone} autoComplete="tel" placeholder="0XX XXX XXXX" error={errors.phoneNumber?.message} {...form.register('phoneNumber')} />
        <SelectField label="Region (optional)" icon={MapPin} error={errors.region?.message} {...form.register('region')}>
          <option value="">Select your region</option>
          {REGION_NAMES.map((name) => (
            <option key={name} value={name}>
              {shortRegionName(name)}
            </option>
          ))}
        </SelectField>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="Password" type="password" icon={Lock} autoComplete="new-password" hint="At least 6 characters" error={errors.password?.message} {...form.register('password')} />
          {confirm.field}
        </div>
        <Checkbox error={errors.acceptedTerms?.message} {...form.register('acceptedTerms')}>
          I agree to the <TermsLinks />
        </Checkbox>
        <FormError message={errors.root?.message} />
        <Button type="submit" loading={create.isPending} className="w-full">
          Create Account
        </Button>
        <p className="text-center text-small">
          Already have an account?{' '}
          <Link to="/login" className={textLink}>
            Sign In
          </Link>
        </p>
      </form>
      <OfficialLinks title="Government Official?" />
    </AuthPage>
  )
}
