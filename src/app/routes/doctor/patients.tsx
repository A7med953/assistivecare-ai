import { useState } from 'react'
import { useT } from '@/lib/i18n'
import { usePatients } from '@/features/doctor/api/doctor'
import { PatientsTable } from '@/features/doctor/components/shared'
import { Async, Card, Tabs } from '@/components/ui'
import type { Risk } from '@/types/api'

export default function Patients() {
  const t = useT()
  const q = usePatients()
  const [f, setF] = useState<'all' | Risk>('all')
  return (
    <Card className="col">
      <div className="between flex-wrap"><div className="h2">{t.doctor.list(q.data?.length ?? 0)}</div>
        <Tabs className="w-full max-w-[360px]" value={f} onChange={setF} items={[['all', t.common.all], ['High', t.doctor.risk.High], ['Medium', t.doctor.risk.Medium], ['Low', t.doctor.risk.Low]]} /></div>
      <Async q={q}>{(list) => <PatientsTable list={list.filter((p) => f === 'all' || p.risk === f)} />}</Async>
    </Card>
  )
}
