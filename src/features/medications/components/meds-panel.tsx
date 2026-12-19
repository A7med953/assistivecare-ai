import { Check, Clock, Pill } from 'lucide-react'
import { Button, Chip, Spinner } from '@/components/ui'
import { useLang, useT, fmtTime } from '@/lib/i18n'
import { useMarkDose, useTodayDoses } from '../api/medications'

// جدول أدوية النهارده مع زرار "تم" (PATCH /medication-logs/{id})
export function MedsPanel({ childId }: { childId: number }) {
  const t = useT(), lang = useLang((s) => s.lang)
  const { data } = useTodayDoses(childId)
  const mark = useMarkDose(childId)
  if (!data) return <div className="card"><Spinner /></div>
  return (
    <div className="card">
      <div className="between"><div className="h2"><Pill size={18} />{t.chat.meds}</div><Chip>{data.filter((d) => d.log.status === 'Taken').length}/{data.length}</Chip></div>
      <div className="list">{data.map(({ medication: m, log }) => {
        const done = log.status === 'Taken'
        return (
          <div key={log.medLogId} className="li">
            <div className={`ico ${done ? '' : 'blu'}`} style={{ width: 34, height: 34 }}>{done ? <Check /> : <Clock />}</div>
            <div className="grow"><b style={{ fontSize: 14 }}>{m.medicationName}</b><div className="mut">{m.dosage} · {fmtTime(log.scheduledTime, lang)}</div></div>
            <Button sm variant={done ? 'ghost' : 'primary'} disabled={mark.isPending} onClick={() => mark.mutate({ medLogId: log.medLogId, status: done ? 'Pending' : 'Taken' })}>{done ? '✓' : t.chat.done}</Button>
          </div>
        )
      })}</div>
    </div>
  )
}
