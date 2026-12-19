import { Chip } from '@/components/ui'
import { useT } from '@/lib/i18n'
import type { PhysiologicalReading } from '@/types/api'

interface Props { label: string; en: string; unit: string; value: number; min: number; max: number; ok: [number, number]; low?: boolean }
// عداد نصف دائري لقراءة واحدة من حساسات الساعة
export function Gauge({ label, en, unit, value, min, max, ok, low }: Props) {
  const t = useT()
  const f = Math.max(0, Math.min(1, (value - min) / (max - min)))
  const bad = low ? value < ok[0] : value > ok[1] // HRV: المشكلة لما يقل
  const a = Math.PI * (1 - f), x = 60 + 46 * Math.cos(a), y = 60 - 46 * Math.sin(a)
  return (
    <div className="card gauge">
      <div className="between"><span className="mut" style={{ fontSize: 12 }}>{en}</span>{bad ? <Chip tone="amb">{t.monitor.out}</Chip> : <Chip tone="blu">{t.monitor.normal}</Chip>}</div>
      <svg viewBox="0 0 120 70" style={{ width: '100%', maxWidth: 150, display: 'block', margin: '6px auto 0' }}>
        <path d="M14 60 A46 46 0 0 1 106 60" fill="none" stroke="#e3e9ee" strokeWidth="10" strokeLinecap="round" />
        <path d={`M14 60 A46 46 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`} fill="none" stroke={bad ? '#c79a3b' : '#5c8aa8'} strokeWidth="10" strokeLinecap="round" />
        <text x="60" y="56" textAnchor="middle" fontSize="20" fontWeight="700" fill="#1f2a24">{value}</text>
      </svg>
      <div className="text-center"><b style={{ fontSize: 14 }}>{label}</b> <span className="mut" style={{ fontSize: 12 }}>{unit}</span></div>
    </div>
  )
}

// الحساسات الخمسة بتاعة ESP32 بالحدود الطبيعية
export function SensorGrid({ r }: { r: PhysiologicalReading }) {
  const t = useT(), s = t.monitor.sensors, u = t.monitor.units
  return (
    <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
      <Gauge label={s.hr} en="HR" unit={u.bpm} value={r.heartRateBpm} min={50} max={160} ok={[60, 110]} />
      <Gauge label={s.hrv} en="HRV" unit={u.ms} value={r.hrvRmssd} min={0} max={120} ok={[40, 100]} low />
      <Gauge label={s.gsr} en="GSR" unit={u.us} value={r.gsrEdaValue} min={0} max={12} ok={[0, 5]} />
      <Gauge label={s.temp} en="Skin Temp" unit={u.c} value={r.skinTemp} min={30} max={38} ok={[32, 35.5]} />
      <Gauge label={s.noise} en="Noise" unit={u.db} value={r.noiseLevelDb} min={30} max={110} ok={[30, 70]} />
    </div>
  )
}
