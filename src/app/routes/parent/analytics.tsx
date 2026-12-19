import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, FileDown, Move, Volume2 } from 'lucide-react'
import { useChildId } from '@/lib/auth-store'
import { useLang, useT } from '@/lib/i18n'
import { paths } from '@/config/paths'
import { useCorrelation, useTriggerStats } from '@/features/analytics/api/analytics'
import { CorrChart } from '@/components/charts'
import { Async, Bar, Card, Icon, PageHeader, Tabs } from '@/components/ui'

// بطاقات الملاحظات تحت الرسم (هتيجي من الـ AI لاحقًا)
const NOTES = {
  ar: [['الضوضاء العالية', 'سبقت 3 من 3 نوبات اليوم (أكتر من 70 dB)'], ['حركة متكررة', 'ارتفاع الحركة IMU بيبدأ قبل النوبة بحوالي دقيقتين'], ['التوقيت المتكرر', '11 ص – 12 م و 3 م: وقت الفسحة والخروج من المدرسة']],
  en: [['Loud noise', 'Preceded 3 of 3 episodes today (above 70 dB)'], ['Repetitive movement', 'IMU movement rises about 2 minutes before an episode'], ['Recurring timing', '11 AM – 12 PM and 3 PM: recess and school pick-up']],
}

export default function Analytics() {
  const t = useT(), lang = useLang((s) => s.lang), childId = useChildId()
  const [range, setRange] = useState<'day' | 'week' | 'month'>('day')
  const corr = useCorrelation(childId, range), trig = useTriggerStats(childId)
  return (<>
    <PageHeader title={t.analytics.title} sub={t.analytics.sub}
      actions={<Tabs className="w-[260px]" value={range} onChange={setRange} items={[['day', t.common.today], ['week', t.common.week], ['month', t.common.month]]} />} />
    <Async q={corr}>{(pts) => (
      <Card><div className="h2">{t.analytics.corr}</div><div className="mut mb-2">{t.analytics.corrSub(pts.filter((p) => p.episode).length)}</div>
        <CorrChart points={pts} labels={{ limit: t.analytics.noiseLimit, episode: t.analytics.lEpisode, noise: t.analytics.lNoise, imu: t.analytics.lImu }} /></Card>
    )}</Async>
    <div className="grid gap-4 lg:grid-cols-3">{NOTES[lang].map(([h, d], i) =>
      <Card key={h}><Icon tone={(['amb', 'blu', ''] as const)[i]}>{[<Volume2 />, <Move />, <Clock />][i]}</Icon><b className="block mt-2">{h}</b><div className="mut">{d}</div></Card>)}</div>
    <Async q={trig}>{(list) => (
      <Card><div className="h2">{t.analytics.triggersWeek}</div>
        <div className="list">{list.map((x) => <div key={x.trigger} className="li"><span className="w-[130px]">{t.monitor.triggers[x.trigger]}</span><div className="grow"><Bar pct={x.percent} color="#5c8aa8" /></div><b>{x.percent}%</b></div>)}</div></Card>
    )}</Async>
    <Link to={paths.parent.reports} className="btn ghost"><FileDown />{t.analytics.export}</Link>
  </>)
}
