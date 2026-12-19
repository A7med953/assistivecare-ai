import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, FilePlus, MessageSquare, Plus } from 'lucide-react'
import { useLang, useT, fmtDate, fmtTime, locale, type Lang } from '@/lib/i18n'
import { paths } from '@/config/paths'
import { useAddNote, useLabs, useNotes, usePatient, usePatientTrends, usePrescriptions } from '@/features/doctor/api/doctor'
import { RiskChip } from '@/features/doctor/components/shared'
import { BarChart, LineChart } from '@/components/charts'
import { Bar, Button, Card, Chip, Spinner, Table, Tabs } from '@/components/ui'

type Tab = 'summary' | 'vitals' | 'behavior' | 'rx' | 'notes'
// أسماء أيام آخر 7 أيام حسب اللغة
const lastDays = (lang: Lang) => Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d.toLocaleDateString(locale(lang), { weekday: 'short' }) })

export default function PatientFile() {
  const t = useT(), lang = useLang((s) => s.lang)
  const id = Number(useParams().id)
  const p = usePatient(id).data, tr = usePatientTrends(id).data, rx = usePrescriptions(id).data, labs = useLabs(id).data, notes = useNotes(id).data
  const add = useAddNote(id)
  const [tab, setTab] = useState<Tab>('summary')
  const [note, setNote] = useState('')
  if (!p) return <Spinner />
  const days = lastDays(lang)
  return (<>
    <Link to={paths.doctor.patients} className="mut row">{lang === 'ar' ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}{t.doctor.back}</Link>
    <Card className="row flex-wrap" style={{ padding: 22 }}>
      <div className="av" style={{ width: 72, height: 72, fontSize: 28, background: 'var(--pri)' }}>{p.fullName[0]}</div>
      <div className="grow"><div className="h1">{p.fullName}</div><div className="mut">{t.common.years(p.age)} · {t.doctor.parent(p.parentName)} · {t.doctor.file(p.fileNo)}</div>
        <div className="row mt-1.5"><Chip>{p.diagnosis}</Chip><RiskChip r={p.risk} /></div></div>
      <Button variant="ghost"><MessageSquare />{t.doctor.msgParent}</Button><Button onClick={() => setTab('notes')}><FilePlus />{t.doctor.newVisit}</Button>
    </Card>
    <Tabs className="max-w-[720px]" value={tab} onChange={setTab} items={(Object.keys(t.doctor.tabs) as Tab[]).map((k) => [k, t.doctor.tabs[k]])} />

    {tab === 'summary' && <div className="grid gap-4 lg:grid-cols-3">
      <Card><div className="h2">{t.doctor.medical}</div><dl className="kv mt-2.5">
        <dt>{t.child.blood}</dt><dd>{p.bloodType}</dd><dt>{t.child.weight}</dt><dd>{p.weightKg} {t.child.kg}</dd><dt>{t.child.height}</dt><dd>{p.heightCm} {t.child.cm}</dd>
        <dt>{t.doctor.allergy}</dt><dd>{p.allergy}</dd><dt>{t.doctor.sensory}</dt><dd>{p.sensory}</dd></dl></Card>
      <Card><div className="h2">{t.doctor.latest}</div><div className="grid grid-cols-2 gap-3 mt-2.5">
        {[[t.monitor.sensors.hr, p.heartRateBpm], ['SpO₂', `${p.spo2}%`], [t.child.temp, `${p.skinTemp}°`], [t.doctor.sleep, `${p.sleepHours} h`]].map(([k, v]) =>
          <div key={k} className="soft"><div className="mut">{k}</div><b className="h2">{v}</b></div>)}</div></Card>
      <Card><div className="h2">{t.doctor.labs}</div><div className="list">{labs?.map((l) => <div key={l.labId} className="li"><div className="grow"><b>{l.testName}</b><div className="mut">{fmtDate(l.takenAt, lang)}</div></div><Chip>{l.result}</Chip></div>)}
        {!labs?.length && <div className="empty">{t.common.noData}</div>}</div></Card>
    </div>}

    {tab === 'vitals' && tr && <div className="grid gap-4 lg:grid-cols-2">
      <Card><div className="h2">{t.doctor.hr12}</div><LineChart data={tr.hrSeries.map((x) => x.bpm)} labels={tr.hrSeries.map((x) => fmtTime(x.at, lang).replace(':00', ''))} /></Card>
      <Card><div className="h2">{t.doctor.sleep7}</div><div className="mt-3.5"><BarChart data={tr.sleepMinutes} labels={days} h={200} highlight={6} /></div></Card>
    </div>}

    {tab === 'behavior' && tr && <div className="grid gap-4 lg:grid-cols-2">
      <Card><div className="h2">{t.doctor.repetitive}</div><div className="mt-3.5"><BarChart data={tr.repetitiveEpisodes} labels={days} h={200} highlight={3} /></div></Card>
      <Card><div className="h2">{t.doctor.triggers}</div><div className="list">{tr.triggers.map((x) => <div key={x.label} className="li"><span className="grow">{x.label}</span><b>{x.percent}%</b></div>)}</div>
        <div className="note mt-2.5">{t.common.notDiagnosis}</div></Card>
    </div>}

    {tab === 'rx' && <Card>
      <Table head={t.doctor.rxCols}>{rx?.map((r) => <tr key={r.medicationId}><td><b>{r.medicationName}</b></td><td>{r.dosage}</td><td>{fmtDate(r.startDate, lang)}</td>
        <td><Chip tone={r.isActive ? 'grn' : ''}>{r.isActive ? t.doctor.rxStatus.Active : t.doctor.rxStatus.Stopped}</Chip></td><td className="w-[180px]"><Bar pct={r.adherencePct} /><span className="mut">{r.adherencePct}%</span></td></tr>)}</Table>
      {!rx?.length && <div className="empty">{t.common.noData}</div>}
      <Button sm className="mt-3"><Plus />{t.doctor.newRx}</Button></Card>}

    {tab === 'notes' && <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <Card><div className="h2">{t.doctor.notes}</div><div className="list">{notes?.map((n) => <div key={n.noteId} className="li items-start"><Chip>{fmtDate(n.createdAt, lang)}</Chip><span className="grow">{n.content}</span></div>)}
        {!notes?.length && <div className="empty">{t.common.noData}</div>}</div></Card>
      <Card className="col"><div className="h2">{t.doctor.newNote}</div>
        <textarea className="input" style={{ minHeight: 140 }} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t.doctor.notePh} />
        <Button disabled={!note.trim() || add.isPending} onClick={() => add.mutate(note.trim(), { onSuccess: () => setNote('') })}>{t.common.save}</Button></Card>
    </div>}
  </>)
}
