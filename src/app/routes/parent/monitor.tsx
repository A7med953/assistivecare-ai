import { Bluetooth, Info } from 'lucide-react'
import { useChildId } from '@/lib/auth-store'
import { useT } from '@/lib/i18n'
import { useLatestReading, useLiveReadings, useSimulateStress } from '@/features/monitoring/api/readings'
import { SensorGrid } from '@/features/monitoring/components/gauge'
import { StressCard } from '@/features/monitoring/components/stress-card'
import { Async, Chip, PageHeader } from '@/components/ui'

export default function Monitor() {
  const t = useT(), childId = useChildId()
  const q = useLatestReading(childId)
  const sim = useSimulateStress(childId)
  useLiveReadings(childId) // SignalR مع الـ .NET الحقيقي
  return (<>
    <PageHeader title={t.monitor.title} sub={t.monitor.sub} actions={<Chip tone="grn"><Bluetooth />{t.monitor.connected}</Chip>} />
    <Async q={q}>{(d) => <>
      {d.analysis && <StressCard analysis={d.analysis} onSimulate={(s) => sim.mutate(s)} />}
      <SensorGrid r={d.reading} />
    </>}</Async>
    <div className="note"><Info />{t.common.notDiagnosis}</div>
  </>)
}
