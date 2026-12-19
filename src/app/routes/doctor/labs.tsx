import { Upload } from 'lucide-react'
import { useLang, useT, fmtDate } from '@/lib/i18n'
import { useLabs } from '@/features/doctor/api/doctor'
import { Async, Button, Card, Chip, Table } from '@/components/ui'

const TONE = { Normal: 'grn', Abnormal: 'red', Pending: 'amb' } as const

export default function Labs() {
  const t = useT(), lang = useLang((s) => s.lang)
  const q = useLabs()
  return (
    <Card><div className="between"><div className="h2">{t.doctor.labsTitle}</div><Button sm><Upload />{t.doctor.uploadResult}</Button></div>
      <Async q={q}>{(list) => <Table head={t.doctor.labCols}>
        {list.map((l) => <tr key={l.labId}><td><b>{l.patientName}</b></td><td>{l.testName}</td><td>{fmtDate(l.takenAt, lang)}</td><td><Chip tone={TONE[l.status]}>{l.result}</Chip></td></tr>)}
      </Table>}</Async>
    </Card>
  )
}
