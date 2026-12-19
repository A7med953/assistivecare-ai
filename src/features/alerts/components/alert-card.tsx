import { useState } from 'react'
import { CheckCircle, ThumbsDown, ThumbsUp } from 'lucide-react'
import type { Alert, ObservedState } from '@/types/api'
import { Button, Chip } from '@/components/ui'
import { useLang, useT, timeAgo } from '@/lib/i18n'
import { ALERT_ICON, SEV_TONE } from '../constants'
import { useAcknowledgeAlert, useAlertFeedback, useClearFeedback } from '../api/alerts'

const STATES: ObservedState[] = ['Calm', 'MildStress', 'Meltdown', 'PhysicalActivity', 'Sleeping']

// سطر تنبيه صغير (لوحة التحكم)
export function AlertRow({ a }: { a: Alert }) {
  const t = useT(), lang = useLang((s) => s.lang), I = ALERT_ICON[a.alertType]
  return (
    <div className="li items-start">
      <div className={`ico ${SEV_TONE[a.severity]}`}><I /></div>
      <div className="grow">
        <div className="row flex-wrap"><b>{a.title}</b><Chip tone={SEV_TONE[a.severity]}>{t.alerts.severity[a.severity]}</Chip>{a.status === 'New' && <Chip tone="red">{t.common.isNew}</Chip>}</div>
        <div className="mut">{a.message}</div><div className="mut" style={{ fontSize: 12 }}>{timeAgo(a.createdAt, lang)}</div>
      </div>
    </div>
  )
}

// تقييم دقة التنبيه → ParentFeedback (بيرجع للـ AI عشان يتعلم)
function Feedback({ a, childId }: { a: Alert; childId: number }) {
  const t = useT()
  const [ok, setOk] = useState<boolean | null>(null)
  const save = useAlertFeedback(childId), clear = useClearFeedback(childId)
  if (a.feedback) return (
    <div className="fb done"><CheckCircle size={15} className="inline align-[-3px]" /> {t.alerts.thanks} <b>{a.feedback.isAccurate ? t.alerts.accurate : t.alerts.inaccurate}</b>
      {a.feedback.actualObservedState && <> · {t.alerts.actualLbl}: <b>{t.alerts.observed[a.feedback.actualObservedState]}</b></>}{' '}
      <button className="mut underline" onClick={() => clear.mutate(a.alertId)}>{t.common.edit}</button></div>
  )
  return (
    <div className="fb">
      <div className="row flex-wrap"><span style={{ fontSize: 13, fontWeight: 600 }}>{t.alerts.accurateQ}</span>
        <Button sm variant={ok === true ? 'primary' : 'ghost'} onClick={() => setOk(true)}><ThumbsUp />{t.alerts.yes}</Button>
        <Button sm variant={ok === false ? 'primary' : 'ghost'} onClick={() => setOk(false)}><ThumbsDown />{t.alerts.no}</Button></div>
      {ok !== null && <div className="row flex-wrap mt-2"><span className="mut" style={{ fontSize: 12 }}>{t.alerts.actual}</span>
        {STATES.map((s) => <button key={s} className="chip" disabled={save.isPending} onClick={() => save.mutate({ alertId: a.alertId, isAccurate: ok, actualObservedState: s })}>{t.alerts.observed[s]}</button>)}</div>}
    </div>
  )
}

export function AlertCard({ a, childId }: { a: Alert; childId: number }) {
  const t = useT(), lang = useLang((s) => s.lang), I = ALERT_ICON[a.alertType]
  const ack = useAcknowledgeAlert(childId)
  return (
    <div className="card" style={a.severity === 'Critical' ? { borderColor: '#efcfcb' } : undefined}>
      <div className="row items-start">
        <div className={`ico ${SEV_TONE[a.severity]}`}><I /></div>
        <div className="grow">
          <div className="row flex-wrap"><b>{a.title}</b><Chip tone={SEV_TONE[a.severity]}>{t.alerts.severity[a.severity]}</Chip>{a.status === 'New' && <Chip>{t.common.isNew}</Chip>}</div>
          <div style={{ fontSize: 14 }}>{a.message}</div><div className="mut" style={{ fontSize: 12 }}>{timeAgo(a.createdAt, lang)}</div>
        </div>
        {a.status === 'New'
          ? <Button sm variant="ghost" disabled={ack.isPending} onClick={() => ack.mutate(a.alertId)}>{t.alerts.ack}</Button>
          : <Chip tone="grn">{t.alerts.acked}</Chip>}
      </div>
      <Feedback a={a} childId={childId} />
    </div>
  )
}
