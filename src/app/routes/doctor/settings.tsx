import { useAuth } from '@/lib/auth-store'
import { useT } from '@/lib/i18n'
import { SettingsPage } from '@/features/users/components/settings-page'

export default function DoctorSettings() {
  const t = useT()
  const user = useAuth((s) => s.user) as (ReturnType<typeof useAuth.getState>['user'] & { specialty?: string; license?: string }) | null
  return <SettingsPage toggles={t.settings.doctorToggles} extra={<>
    <label className="f">{t.settings.specialty}<input className="input" defaultValue={user?.specialty} /></label>
    <label className="f">{t.settings.license}<input className="input" dir="ltr" defaultValue={user?.license} /></label>
  </>} />
}
