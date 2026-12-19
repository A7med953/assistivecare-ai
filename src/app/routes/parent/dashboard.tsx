import { Link } from 'react-router-dom'
import { BatteryMedium, Bot, Check, Clock, HeartPulse, Library, Lightbulb, Sparkles, Thermometer, Footprints } from 'lucide-react'
import { useChildId } from '@/lib/auth-store'
import { useLang, useT, fmtNum, fmtTime } from '@/lib/i18n'
import { paths } from '@/config/paths'
import { useChild } from '@/features/children/api/children'
import { useDashboard } from '@/features/analytics/api/analytics'
import { useLatestReading, useLiveReadings, useSimulateStress } from '@/features/monitoring/api/readings'
import { useAlerts } from '@/features/alerts/api/alerts'
import { useDevice } from '@/features/device/api/device'
import { useTodayDoses } from '@/features/medications/api/medications'
import { useMaterials } from '@/features/library/api/library'
import { StressCard } from '@/features/monitoring/components/stress-card'
import { SensorGrid } from '@/features/monitoring/components/gauge'
import { AlertRow } from '@/features/alerts/components/alert-card'
import { BookCover } from '@/features/library/components/library-view'
import { LineChart } from '@/components/charts'
import { Card, Chip, Icon, Spinner } from '@/components/ui'

const age = (dob: string) => Math.floor((Date.now() - new Date(dob).getTime()) / 3.156e10)

export default function Dashboard() {
  const t = useT(), lang = useLang((s) => s.lang), childId = useChildId()
  const child = useChild(childId).data, dash = useDashboard(childId).data, live = useLatestReading(childId).data
  const alerts = useAlerts(childId).data, device = useDevice(childId).data, meds = useTodayDoses(childId).data, books = useMaterials().data
  const sim = useSimulateStress(childId)
  useLiveReadings(childId)
  if (!child || !dash) return <Spinner />
  const stats: [typeof HeartPulse, string, string, string, '' | 'blu' | 'amb'][] = [
    [HeartPulse, t.dashboard.hr, `${live?.reading.heartRateBpm ?? '—'} ${t.dashboard.bpm}`, t.dashboard.normal, ''],
    [Thermometer, t.dashboard.temp, `${live?.reading.skinTemp ?? '—'}°`, t.dashboard.normal, 'blu'],
    [Footprints, t.dashboard.steps, fmtNum(dash.steps, lang), t.dashboard.vsYesterday, 'amb'],
    [BatteryMedium, t.dashboard.battery, `${device?.batteryLevel ?? '—'}%`, t.dashboard.connected, ''],
  ]
  return (<>
    <Card className="row flex-wrap" style={{ background: 'var(--soft)' }}>
      <div className="av" style={{ width: 64, height: 64, fontSize: 24 }}>{child.fullName[0]}</div>
      <div className="grow"><div className="h2">{child.fullName}</div><div className="mut">{t.common.years(age(child.dateOfBirth))} · {child.zoneName} · <Chip tone="grn">{child.status}</Chip></div></div>
      <Link to={paths.parent.child} className="btn ghost">{t.dashboard.viewProfile}</Link>
      <Link to={paths.parent.assistant} className="btn"><Bot />{t.dashboard.askAssistant}</Link>
    </Card>
    {live?.analysis && <StressCard analysis={live.analysis} onSimulate={(s) => sim.mutate(s)} />}
    {live && <SensorGrid r={live.reading} />}
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">{stats.map(([I, l, v, c, tone]) =>
      <Card key={l}><div className="between"><Icon tone={tone}><I /></Icon><Chip>{c}</Chip></div><div className="big mt-1.5">{v}</div><div className="mut">{l}</div></Card>)}</div>
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <Card><div className="between"><div><div className="h2">{t.dashboard.activity}</div><div className="mut">{t.dashboard.hrToday}</div></div><Link to={paths.parent.analytics} className="btn ghost sm">{t.common.details}</Link></div>
        <LineChart data={dash.hrSeries.map((p) => p.bpm)} labels={dash.hrSeries.map((p) => fmtTime(p.at, lang).replace(':00', ''))} /></Card>
      <Card><div className="between"><div className="h2">{t.dashboard.recentAlerts}</div><Link to={paths.parent.alerts} className="mut">{t.common.viewAll}</Link></div>
        <div className="list">{alerts?.slice(0, 3).map((a) => <AlertRow key={a.alertId} a={a} />)}</div></Card>
    </div>
    <div className="grid gap-4 lg:grid-cols-3">
      <Card><div className="h2"><Sparkles size={18} />{t.dashboard.insights}</div>
        <div className="list mt-2">{dash.insights.map((i) => <div key={i.title} className="li items-start"><Icon><Lightbulb /></Icon><div><b>{i.title}</b><div className="mut">{i.text}</div></div></div>)}</div></Card>
      <Card><div className="between"><div className="h2">{t.dashboard.meds}</div><Link to={paths.parent.assistant} className="mut">{t.common.manage}</Link></div>
        <div className="list">{meds?.map(({ medication: m, log }) => <div key={log.medLogId} className="li">
          <Icon tone={log.status === 'Taken' ? '' : 'amb'}>{log.status === 'Taken' ? <Check /> : <Clock />}</Icon>
          <div className="grow"><b>{m.medicationName}</b><div className="mut">{m.dosage}</div></div><span className="mut">{fmtTime(log.scheduledTime, lang)}</span></div>)}</div></Card>
      <Card className="col"><div className="h2">{t.dashboard.library}</div><div className="mut">{t.dashboard.suggested}</div>
        {books?.[1] && <BookCover b={books[1]} className="!aspect-auto min-h-[150px]" />}
        <Link to={paths.parent.library} className="btn ghost"><Library />{t.dashboard.openLibrary}</Link></Card>
    </div>
  </>)
}
