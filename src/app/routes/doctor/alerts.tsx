import { useLang, useT, timeAgo } from '@/lib/i18n'
import { useMedicalAlerts, useReviewAlert } from '@/features/doctor/api/doctor'
import { SEV_TONE } from '@/features/alerts/constants'
import { Async, Button, Card, Chip, Table } from '@/components/ui'

const ORDER = { Critical: 0, Warning: 1, Info: 2 }

export default function DoctorAlerts() {
  const t = useT(), lang = useLang((s) => s.lang)
  const q = useMedicalAlerts(), review = useReviewAlert()
  return (
    <Card><div className="h2">{t.doctor.alertsTitle}</div>
      <Async q={q}>{(list) => <Table head={t.doctor.alertCols}>
        {[...list].sort((a, b) => ORDER[a.severity] - ORDER[b.severity]).map((a) => (
          <tr key={a.alertId}><td><b>{a.patientName}</b></td><td>{a.message}</td><td><Chip tone={SEV_TONE[a.severity]}>{t.alerts.severity[a.severity]}</Chip></td>
            <td className="mut">{timeAgo(a.createdAt, lang)}</td>
            <td>{a.reviewed ? <Chip tone="grn">{t.doctor.reviewed}</Chip> : <Button sm disabled={review.isPending} onClick={() => review.mutate(a.alertId)}>{t.doctor.review}</Button>}</td></tr>))}
      </Table>}</Async>
    </Card>
  )
}
