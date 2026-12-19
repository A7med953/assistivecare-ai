import { useState } from 'react'
import { FileText, Sheet } from 'lucide-react'
import { useChildId } from '@/lib/auth-store'
import { useLang, useT, fmtTime } from '@/lib/i18n'
import { useChild } from '@/features/children/api/children'
import { useStressEvents } from '@/features/analytics/api/analytics'
import { Button, Card, Chip, Spinner, Table } from '@/components/ui'
import type { StressEvent } from '@/types/api'

const day = (offset: number) => { const d = new Date(); d.setDate(d.getDate() + offset); return d.toLocaleDateString('en-CA') } // yyyy-mm-dd

// تقارير بفلتر تاريخ + تصدير CSV / PDF (من المتصفح لحد ما الـ backend يولّد الملفات)
export default function Reports() {
  const t = useT(), lang = useLang((s) => s.lang), childId = useChildId()
  const child = useChild(childId).data
  const [from, setFrom] = useState(day(-6)), [to, setTo] = useState(day(0))
  const { data: rows, isLoading } = useStressEvents(childId, from, to)
  const cells = (e: StressEvent) => [e.occurredAt.slice(0, 10), fmtTime(e.occurredAt, lang), t.monitor.states[e.stressState], t.monitor.triggers[e.trigger], e.heartRateBpm, `${e.noiseLevelDb} dB`]

  const csv = () => {
    const body = [t.reports.cols, ...(rows ?? []).map(cells)].map((r) => r.join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + body], { type: 'text/csv;charset=utf-8' }))
    a.download = `assistivecare-report-${from}_${to}.csv`; a.click(); URL.revokeObjectURL(a.href)
  }
  const pdf = () => {
    const w = open('', '_blank'); if (!w) return alert(t.reports.popup)
    const table = `<table><tr>${t.reports.cols.map((c) => `<th>${c}</th>`).join('')}</tr>${(rows ?? []).map((r) => `<tr>${cells(r).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`
    w.document.write(`<html dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>${t.reports.title}</title><style>body{font-family:system-ui;padding:24px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ccc;padding:6px;text-align:start}</style></head><body><h2>${t.reports.docTitle(child?.fullName ?? '')}</h2><p>${t.reports.period(from, to)}</p>${table}<script>print()</script></body></html>`)
    w.document.close()
  }
  const avg = rows?.length ? Math.round(rows.reduce((s, r) => s + r.noiseLevelDb, 0) / rows.length) + ' dB' : '—'
  const top = rows?.length ? t.monitor.triggers[Object.entries(rows.reduce<Record<string, number>>((m, r) => ({ ...m, [r.trigger]: (m[r.trigger] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1])[0][0] as StressEvent['trigger']] : '—'
  return (<>
    <div><div className="h1">{t.reports.title}</div><div className="mut">{t.reports.sub}</div></div>
    <Card><div className="grid gap-2.5 items-end grid-cols-2 md:grid-cols-[1fr_1fr_auto_auto]">
      <label className="f">{t.reports.from}<input type="date" className="input" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></label>
      <label className="f">{t.reports.to}<input type="date" className="input" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></label>
      <Button onClick={pdf} disabled={!rows?.length}><FileText />PDF</Button><Button variant="ghost" onClick={csv} disabled={!rows?.length}><Sheet />CSV</Button>
    </div></Card>
    <div className="grid gap-2.5 grid-cols-2 lg:grid-cols-4">{([[t.reports.episodes, rows?.length ?? 0], [t.reports.high, rows?.filter((r) => r.stressState === 'High').length ?? 0], [t.reports.top, top], [t.reports.avgNoise, avg]] as const).map(([k, v]) =>
      <Card key={k}><div className="mut">{k}</div><div className="h2">{v}</div></Card>)}</div>
    <Card><div className="h2">{t.reports.log(rows?.length ?? 0)}</div>
      {isLoading ? <Spinner /> : <Table head={t.reports.cols}>
        {rows?.map((e) => { const c = cells(e); return <tr key={e.eventId}><td>{c[0]}</td><td>{c[1]}</td><td><Chip tone={e.stressState === 'High' ? 'amb' : 'blu'}>{c[2]}</Chip></td><td>{c[3]}</td><td>{c[4]}</td><td>{c[5]}</td></tr> })}
        {!rows?.length && <tr><td colSpan={6} className="empty">{t.reports.none}</td></tr>}
      </Table>}
    </Card>
  </>)
}
