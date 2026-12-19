import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { Languages, LogIn, ShieldCheck } from 'lucide-react'
import { makeLoginSchema, useLogin, type LoginInput } from '@/features/auth/api/auth'
import { paths } from '@/config/paths'
import { useLang, useT } from '@/lib/i18n'
import { Button, ErrorBox, Tabs } from '@/components/ui'

// حسابات الديمو (موجودة في testing/mocks/db.ts)
const DEMO = { Parent: 'sara@example.com', Doctor: 'dr.khaled@clinic.com' } as const

export default function Login() {
  const t = useT()
  const toggle = useLang((s) => s.toggle)
  const nav = useNavigate()
  const login = useLogin()
  const [role, setRole] = useState<keyof typeof DEMO>('Parent')
  const schema = useMemo(() => makeLoginSchema(t.login), [t])
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<LoginInput>({ resolver: zodResolver(schema), defaultValues: { email: DEMO.Parent, password: '12345678' } })
  const pick = (r: keyof typeof DEMO) => { setRole(r); setValue('email', DEMO[r]) }
  const submit = (v: LoginInput) => login.mutate(v, { onSuccess: (d) => nav(d.user.role === 'Doctor' ? paths.doctor.root : paths.parent.root) })

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="col w-full max-w-[520px] m-auto p-10 justify-center">
        <div className="flex justify-end"><Button variant="ghost" sm onClick={toggle}><Languages />{t.common.switchLang}</Button></div>
        <div className="text-center">
          <div className="ico m-auto" style={{ width: 56, height: 56, background: 'var(--pri)', color: '#fff' }}><ShieldCheck /></div>
          <div className="h1 mt-2.5">AssistiveCare AI</div><div className="mut">{t.login.tagline}</div>
        </div>
        <div className="h2">{t.login.welcome}</div>
        <div className="mut -mb-1.5">{t.login.as}</div>
        <Tabs value={role} onChange={pick} items={[['Parent', t.roles.Parent], ['Doctor', t.roles.Doctor]]} />
        <form className="col" onSubmit={handleSubmit(submit)} noValidate>
          <label className="f">{t.login.email}<input className="input" dir="ltr" autoComplete="email" {...register('email')} /></label>
          {errors.email && <span className="ferr">{errors.email.message}</span>}
          <label className="f">{t.login.password}<input className="input" type="password" autoComplete="current-password" {...register('password')} /></label>
          {errors.password && <span className="ferr">{errors.password.message}</span>}
          <ErrorBox error={login.error} />
          <Button type="submit" block disabled={login.isPending}><LogIn />{login.isPending ? t.login.submitting : t.login.submit}</Button>
        </form>
        <div className="note">{t.login.demoNote}</div>
      </div>
      <div className="hidden md:grid place-items-center p-10 bg-soft">
        <div className="col text-center max-w-[440px]">
          <div style={{ fontSize: 120 }}>{role === 'Parent' ? '👩‍👦' : '🩺'}</div>
          <div className="h1">{role === 'Parent' ? t.login.heroParent : t.login.heroDoctor}</div>
          <div className="mut">{role === 'Parent' ? t.login.heroParentText : t.login.heroDoctorText}</div>
        </div>
      </div>
    </div>
  )
}
