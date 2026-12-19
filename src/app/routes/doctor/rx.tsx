import { Plus } from 'lucide-react'
import { useLang, useT, fmtDate } from '@/lib/i18n'
import { usePrescriptions } from '@/features/doctor/api/doctor'
import { Async, Bar, Button, Card, Chip, Table } from '@/components/ui'

export default function Prescriptions() {
  const t = useT(), lang = useLang((s) => s.lang)
  const q = usePrescriptions()
  return (
    <Card><div className="between"><div className="h2">{t.nav.rx}</div><Button sm><Plus />{t.doctor.newRx}</Button></div>
      <Async q={q}>{(list) => <Table head={t.doctor.rxAll}>
        {list.map((r) => <tr key={r.medicationId}><td><b>{r.patientName}</b></td><td>{r.medicationName}</td><td>{r.dosage}</td><td>{fmtDate(r.startDate, lang)}</td>
          <td><Chip tone={r.isActive ? 'grn' : ''}>{r.isActive ? t.doctor.rxStatus.Active : t.doctor.rxStatus.Stopped}</Chip></td>
          <td className="w-[160px]"><Bar pct={r.adherencePct} /><span className="mut">{r.adherencePct}%</span></td></tr>)}
      </Table>}</Async>
    </Card>
  )
}
