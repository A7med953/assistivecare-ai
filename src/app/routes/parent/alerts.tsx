import { Brain } from 'lucide-react'
import { useChildId } from '@/lib/auth-store'
import { useT } from '@/lib/i18n'
import { useAlerts } from '@/features/alerts/api/alerts'
import { AlertCard } from '@/features/alerts/components/alert-card'
import { Async, Chip, PageHeader } from '@/components/ui'

export default function Alerts() {
  const t = useT(), childId = useChildId()
  const q = useAlerts(childId)
  return (<>
    <PageHeader title={t.alerts.title} sub={t.alerts.sub}
      actions={<Chip tone="blu"><Brain />{t.alerts.saved(q.data?.filter((a) => a.feedback).length ?? 0)}</Chip>} />
    <Async q={q}>{(list) => <div className="col" style={{ gap: 16 }}>{list.map((a) => <AlertCard key={a.alertId} a={a} childId={childId} />)}</div>}</Async>
  </>)
}
