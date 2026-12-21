import { zodResolver } from '@hookform/resolvers/zod'
import { Lock, Mail, Phone, UserRound } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { registerSchema, type RegisterData, type RegisterInput } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { Checkbox, TextField } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { Notice } from '@/components/ui/Notice'
import { showErrors } from '@/hooks/formErrors'
import { AuthPage } from '@/layouts/AuthLayout'
import { useRegister } from './api'
import { TermsLinks, textLink, useConfirmPassword } from './fields'
import { OfficialScope, type OfficialForm } from './OfficialScope'
import { OFFICIAL_TEXT, type OfficialRole } from './officials'

const EMPTY = {
  region: '', constituency: '', ministry: '', assemblyRole: '', district: '', serviceNumber: '', rank: '', displayName: '', email: '', phoneNumber: '', password: '',
  acceptedTerms: false,
}

function OfficialRegister({ role }: { role: OfficialRole }) {
  const text = OFFICIAL_TEXT[role]
  const create = useRegister()
  const confirm = useConfirmPassword()
  // One form for every official role: the shared schema picks the rules for the role and drops the other fields.
  const form = useForm<OfficialForm, unknown, RegisterData>({
    resolver: zodResolver(registerSchema) as never,
    defaultValues: { role, ...EMPTY },
  })
  const { errors } = form.formState
  const submit = form.handleSubmit(
    (data) => {
      if (confirm.check(form.getValues('password')))
        create.mutate(data as RegisterInput, { onError: (error) => showErrors(error, form.setError) })
    },
    () => void confirm.check(form.getValues('password')),
  )
  const isAssembly = role === 'local_assembly'
  return (
    <AuthPage back width="wide" title={text.title} intro={`${text.intro}.`}>
      <form onSubmit={(e) => void submit(e)} noValidate className="space-y-5">
        <fieldset className="card space-y-4 p-5">
          <legend className="sr-only">{text.section}</legend>
          <div>
            <p aria-hidden className="text-section font-semibold">{text.section}</p>
            <p className="text-muted text-small">{text.sectionHint}</p>
          </div>
          <OfficialScope role={role} form={form} />
        </fieldset>
        <fieldset className="card space-y-4 p-5">
          <legend className="sr-only">Personal Information</legend>
          <p aria-hidden className="text-section font-semibold">Personal Information</p>
          <TextField label="Full Name" hint="As on official records" icon={UserRound} autoComplete="name" error={errors.displayName?.message} {...form.register('displayName')} />
          <TextField label={text.email} type="email" placeholder={text.emailHint} icon={Mail} autoComplete="email" error={errors.email?.message} {...form.register('email')} />
          <TextField
            label={isAssembly ? 'Phone Number (optional)' : 'Official Phone Number'}
            type="tel"
            placeholder="+233 XX XXX XXXX"
            icon={Phone}
            autoComplete="tel"
            error={errors.phoneNumber?.message}
            {...form.register('phoneNumber')}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField label="Password" type="password" icon={Lock} autoComplete="new-password" hint={`At least ${isAssembly ? 6 : 8} characters`} error={errors.password?.message} {...form.register('password')} />
            {confirm.field}
          </div>
        </fieldset>
        <Notice>{text.notice}</Notice>
        <div className="space-y-4">
          <Checkbox error={errors.acceptedTerms?.message} {...form.register('acceptedTerms')}>
            I accept the <TermsLinks />
            {text.confirmation && <>, and confirm that I am {text.confirmation}</>}.
          </Checkbox>
          <FormError message={errors.root?.message} />
          <Button type="submit" loading={create.isPending} className="w-full">
            {text.button}
          </Button>
          <p className="text-center text-small">
            <Link to="/register" className={textLink}>
              Register as a citizen instead
            </Link>
          </p>
        </div>
      </form>
    </AuthPage>
  )
}

export const MpRegisterPage = () => <OfficialRegister role="mp" />
export const RegionalMinisterRegisterPage = () => <OfficialRegister role="regional_minister" />
export const CabinetMinisterRegisterPage = () => <OfficialRegister role="cabinet_minister" />
export const LocalAssemblyRegisterPage = () => <OfficialRegister role="local_assembly" />
export const PoliceOfficerRegisterPage = () => <OfficialRegister role="police_officer" />
export const ImmigrationOfficerRegisterPage = () => <OfficialRegister role="immigration_officer" />
