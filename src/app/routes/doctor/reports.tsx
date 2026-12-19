import { useNavigate } from 'react-router-dom'
import { Download, Eye } from 'lucide-react'
import { useLang, useT, locale } from '@/lib/i18n'
import { paths } from '@/config/paths'
import { usePatients } from '@/features/doctor/api/doctor'
import { RiskChip } from '@/features/doctor/components/shared'
import { Async, Button, Card } from '@/components/ui'

export default function DoctorReports() {
  const t = useT(), lang = useLang((s) => s.lang), nav = useNavigate()
  const q = usePatients()
  const month = new Date().toLocaleDateString(locale(lang), { month: 'long' })
  return (
    <Async q={q}>{(list) => <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{list.map((p) => (
      <Card key={p.childId} className="col">
        <div className="row"><div className="av">{p.fullName[0]}</div><div className="grow"><b>{p.fullName}</b><div className="mut">{t.doctor.monthly} — {month}</div></div><RiskChip r={p.risk} /></div>
        <div className="row"><Button sm variant="ghost" className="grow" onClick={() => nav(paths.doctor.patient(p.childId))}><Eye />{t.doctor.view}</Button>
          <Button sm className="grow" onClick={() => window.print()}><Download />PDF</Button></div>
      </Card>))}</div>}</Async>
  )
}
