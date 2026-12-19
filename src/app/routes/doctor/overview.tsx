import { Link } from 'react-router-dom'
import { Activity, Bot, CalendarDays, OctagonAlert, Pill, Siren, Sparkles, Users } from 'lucide-react'
import { useLang, useT, fmtTime, timeAgo } from '@/lib/i18n'
import { paths } from '@/config/paths'
import { useAppointments, useMedicalAlerts, usePatients, usePrescriptions } from '@/features/doctor/api/doctor'
import { PatientsTable } from '@/features/doctor/components/shared'
import { SEV_TONE } from '@/features/alerts/constants'
import { Card, Chip, Icon, Spinner } from '@/components/ui'

const SUMMARY = {
  ar: 'حالتان عاليتا الخطورة اليوم (جنى، ليلى). لوحظ ارتفاع النبض المرتبط بالحركة المتكررة عند 3 مرضى في نفس التوقيت (11ص–1م)، غالبًا أوقات الأنشطة المدرسية.',
  en: 'Two high-risk cases today (Jana, Laila). HR rises linked to repetitive movement were seen in 3 patients at the same time (11 AM–1 PM), likely school activity hours.',
}

export default function Overview() {
  const t = useT(), lang = useLang((s) => s.lang)
  const pts = usePatients().data, appts = useAppointments().data, alerts = useMedicalAlerts().data, rx = usePrescriptions().data
  if (!pts || !appts) return <Spinner />
  const stats: [typeof Users, string, number, '' | 'red' | 'blu' | 'amb'][] = [
    [Users, t.doctor.total, pts.length, ''], [OctagonAlert, t.doctor.highRisk, pts.filter((p) => p.risk === 'High').length, 'red'],
    [CalendarDays, t.doctor.todayAppts, appts.length, 'blu'], [Pill, t.doctor.activeRx, rx?.filter((r) => r.isActive).length ?? 0, 'amb'],
  ]
  return (<>
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">{stats.map(([I, l, v, tone]) =>
      <Card key={l} className="row"><Icon tone={tone}><I /></Icon><div><div className="big">{v}</div><div className="mut">{l}</div></div></Card>)}</div>
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <Card><div className="between"><div className="h2">{t.doctor.needReview}</div><Link to={paths.doctor.patients} className="btn ghost sm">{t.doctor.allPatients}</Link></div>
        <PatientsTable list={pts.filter((p) => p.risk !== 'Low')} /></Card>
      <Card><div className="h2">{t.doctor.todayAppts}</div>
        <div className="col mt-2.5" style={{ gap: 8 }}>{appts.map((a) => <div key={a.appointmentId} className="slot">
          <div className="between"><b>{fmtTime(a.startsAt, lang)}</b><Chip>{t.doctor.mode[a.mode]}</Chip></div><div>{a.patientName}</div><div className="mut">{a.kind}</div></div>)}</div></Card>
    </div>
    <div className="grid gap-4 lg:grid-cols-2">
      <Card><div className="between"><div className="h2"><Siren size={18} />{t.doctor.critical}</div><Link to={paths.doctor.alerts} className="mut">{t.common.all}</Link></div>
        <div className="list">{alerts?.slice(0, 3).map((a) => <div key={a.alertId} className="li"><Icon tone={SEV_TONE[a.severity]}><Activity /></Icon>
          <div className="grow"><b>{a.patientName}</b><div className="mut">{a.message}</div></div><span className="mut">{timeAgo(a.createdAt, lang)}</span></div>)}</div></Card>
      <Card><div className="h2"><Sparkles size={18} />{t.doctor.aiSummary}</div>
        <div className="note mt-2.5" style={{ fontSize: 14, lineHeight: 1.9 }}>{SUMMARY[lang]}</div>
        <Link to={paths.doctor.ai} className="btn mt-3"><Bot />{t.doctor.askAi}</Link></Card>
    </div>
  </>)
}
