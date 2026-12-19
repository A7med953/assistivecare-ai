import { AlertTriangle, Pencil, Phone, Stethoscope } from 'lucide-react'
import { useChildId } from '@/lib/auth-store'
import { useLang, useT, fmtDate } from '@/lib/i18n'
import { useChild, useEmergencyContacts, useHealthActivities } from '@/features/children/api/children'
import { useLatestReading } from '@/features/monitoring/api/readings'
import { Button, Card, Chip, Icon, Spinner } from '@/components/ui'

export default function ChildProfile() {
  const t = useT(), lang = useLang((s) => s.lang), childId = useChildId()
  const c = useChild(childId).data, contacts = useEmergencyContacts(childId).data, acts = useHealthActivities(childId).data
  const live = useLatestReading(childId).data
  if (!c) return <Spinner />
  const age = Math.floor((Date.now() - new Date(c.dateOfBirth).getTime()) / 3.156e10)
  return (<>
    <Card className="row flex-wrap" style={{ background: 'var(--soft)', padding: 24 }}>
      <div className="av" style={{ width: 84, height: 84, fontSize: 32 }}>{c.fullName[0]}</div>
      <div className="grow"><div className="h1">{c.fullName}</div><div className="mut">{t.common.years(age)} · {c.school}</div>
        <div className="row flex-wrap mt-2"><Chip>{c.diagnosis}</Chip><Chip tone="grn">{c.status}</Chip></div></div>
      <Button variant="ghost"><Pencil />{t.child.edit}</Button>
    </Card>
    <div className="grid gap-4 lg:grid-cols-3">
      <Card><div className="h2">{t.child.vitals}</div>
        <div className="grid grid-cols-2 gap-3 mt-3">{[[t.child.blood, c.bloodType], [t.child.weight, `${c.weightKg} ${t.child.kg}`], [t.child.height, `${c.heightCm} ${t.child.cm}`], [t.child.temp, `${live?.reading.skinTemp ?? '—'}°`]].map(([k, v]) =>
          <div key={k} className="soft"><div className="mut">{k}</div><div className="h2">{v}</div></div>)}</div></Card>
      <Card><div className="h2">{t.child.sens}</div>
        <div className="col mt-3" style={{ gap: 8 }}>{c.sensitivities?.map((s) => <Chip key={s} tone="amb" className="w-fit"><AlertTriangle />{s}</Chip>)}</div>
        <div className="note mt-3">{t.child.sensNote}</div></Card>
      <Card><div className="h2">{t.child.contacts}</div>
        <div className="list">{contacts?.map((p) => <div key={p.contactId} className="li"><div className="av">{p.contactName[0]}</div>
          <div className="grow"><b>{p.contactName}</b><div className="mut">{p.relationship} · <span dir="ltr">{p.phoneNumber}</span></div></div>
          <a className="ico" href={`tel:${p.phoneNumber}`} aria-label={p.phoneNumber}><Phone /></a></div>)}</div></Card>
    </div>
    <Card><div className="h2">{t.child.health}</div>
      <div className="list">{acts?.map((a) => <div key={a.activityId} className="li"><Icon><Stethoscope /></Icon>
        <div className="grow"><b>{a.title}</b><div className="mut">{fmtDate(a.date, lang)}</div></div><Chip tone={a.status === 'Upcoming' ? 'amb' : 'grn'}>{t.child.status[a.status]}</Chip></div>)}</div></Card>
  </>)
}
