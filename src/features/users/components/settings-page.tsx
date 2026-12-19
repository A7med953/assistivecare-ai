import { useEffect, useState, type ReactNode } from 'react'
import { Lock } from 'lucide-react'
import { useAuth } from '@/lib/auth-store'
import { useLang, useT, type Lang } from '@/lib/i18n'
import { useMySettings, useSaveSettings, useUpdateMe } from '../api/me'
import { Button, Card, ErrorBox, Toggle } from '@/components/ui'

// إعدادات مشتركة بين البوابتين: الحساب + اللغة + الإشعارات
export function SettingsPage({ toggles, extra }: { toggles: string[]; extra?: ReactNode }) {
  const t = useT(), { lang, setLang } = useLang()
  const user = useAuth((s) => s.user)
  const me = useUpdateMe(), prefs = useMySettings().data, savePrefs = useSaveSettings()
  const [form, setForm] = useState({ fullName: user?.fullName ?? '', email: user?.email ?? '' })
  const [ok, setOk] = useState(false)
  useEffect(() => { setForm({ fullName: user?.fullName ?? '', email: user?.email ?? '' }) }, [user])
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="col"><div className="h2">{extra ? t.settings.profile : t.settings.account}</div>
        <label className="f">{t.settings.name}<input className="input" value={form.fullName} onChange={(e) => { setForm({ ...form, fullName: e.target.value }); setOk(false) }} /></label>
        <label className="f">{t.settings.email}<input className="input" dir="ltr" value={form.email} onChange={(e) => { setForm({ ...form, email: e.target.value }); setOk(false) }} /></label>
        {extra}
        <label className="f">{t.settings.language}<select className="input" value={lang} onChange={(e) => setLang(e.target.value as Lang)}><option value="ar">العربية</option><option value="en">English</option></select></label>
        <ErrorBox error={me.error} />
        <Button disabled={me.isPending} onClick={() => me.mutate(form, { onSuccess: () => setOk(true) })}>{ok ? t.common.saved : t.common.save}</Button>
      </Card>
      <Card><div className="h2">{t.settings.notifications}</div>
        {toggles.map((s, i) => <div key={s} className="li"><span className="grow">{s}</span>
          <Toggle on={!!prefs?.notificationToggles[i]} label={s} onChange={(v) => prefs && savePrefs.mutate({ notificationToggles: prefs.notificationToggles.map((x, j) => (j === i ? v : x)) })} /></div>)}
        <div className="note mt-2.5"><Lock />{t.settings.secure}</div>
      </Card>
    </div>
  )
}

