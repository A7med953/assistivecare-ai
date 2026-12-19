import { Plus } from 'lucide-react'
import { useLang, useT, fmtDate, fmtTime } from '@/lib/i18n'
import { useAppointments, useCheckIn, usePatients } from '@/features/doctor/api/doctor'
import { Button, Card, Chip, Spinner } from '@/components/ui'

export default function Appointments() {
  const t = useT(), lang = useLang((s) => s.lang)
  const appts = useAppointments().data, pts = usePatients().data, checkIn = useCheckIn()
  if (!appts) return <Spinner />
  // خانة فاضية الساعة 9 قبل أول موعد (زي الديمو)
  const nine = new Date(); nine.setHours(9, 0, 0, 0)
  const slots = [{ at: nine.toISOString(), a: undefined }, ...appts.map((a) => ({ at: a.startsAt, a }))]
  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <Card><div className="between"><div className="h2">{t.doctor.schedule} — {fmtDate(new Date().toISOString(), lang)}</div><Button sm><Plus />{t.doctor.newAppt}</Button></div>
        <div className="col mt-3" style={{ gap: 10 }}>{slots.map(({ at, a }) => (
          <div key={at} className="row"><b className="mut w-[70px]">{fmtTime(at, lang)}</b>
            {a ? <div className="slot grow between flex-wrap"><div><b>{a.patientName}</b><div className="mut">{a.kind}</div></div>
              <div className="row"><Chip>{t.doctor.mode[a.mode]}</Chip>
                {a.checkedIn ? <Chip tone="grn">✓</Chip> : <Button sm variant="ghost" disabled={checkIn.isPending} onClick={() => checkIn.mutate(a.appointmentId)}>{a.mode === 'Online' ? t.doctor.call : t.doctor.checkIn}</Button>}</div></div>
              : <div className="grow note">{t.doctor.free}</div>}
          </div>))}</div></Card>
      <Card><div className="h2">{t.doctor.nextWeek}</div>
        <div className="list">{pts?.map((p) => <div key={p.childId} className="li"><div className="grow"><b>{p.fullName}</b><div className="mut">{p.diagnosis}</div></div><Chip>{fmtDate(p.nextVisitAt, lang)}</Chip></div>)}</div></Card>
    </div>
  )
}
