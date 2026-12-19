// رسوم بيانية SVG خفيفة (من غير مكتبة) بنفس شكل الديمو
import { useId } from 'react'

export function LineChart({ data, labels, h = 180 }: { data: number[]; labels: string[]; h?: number }) {
  const id = useId(), w = 600
  if (data.length < 2) return null
  const max = Math.max(...data) + 10, min = Math.min(...data) - 10
  const pts = data.map((v, i) => [(i * w) / (data.length - 1), h - ((v - min) / (max - min)) * (h - 20) - 10])
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h + 22}`} className="w-full h-auto" preserveAspectRatio="none" role="img">
      <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6f8f7c" stopOpacity=".35" /><stop offset="1" stopColor="#6f8f7c" stopOpacity="0" /></linearGradient></defs>
      {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2={w} y1={h * f} y2={h * f} stroke="#e1e6e1" />)}
      <path d={`${d} L${w} ${h} L0 ${h}Z`} fill={`url(#${id})`} /><path d={d} fill="none" stroke="#4f6f5c" strokeWidth="2.5" />
      {labels.map((l, i) => i % 2 ? null : <text key={i} x={pts[i][0]} y={h + 18} fontSize="12" fill="#6b766f" textAnchor="middle">{l}</text>)}
    </svg>
  )
}

export function BarChart({ data, labels, h = 160, highlight = -1 }: { data: number[]; labels: string[]; h?: number; highlight?: number }) {
  const max = Math.max(...data, 1)
  return (
    <div className="flex items-end gap-2" style={{ height: h }}>
      {data.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1.5 h-full">
          <div title={String(v)} className="w-full max-w-[34px] rounded-t-lg rounded-b-sm" style={{ height: (v / max) * (h - 26), background: i === highlight ? '#4f6f5c' : '#a9c2b1' }} />
          <span className="mut" style={{ fontSize: 11 }}>{labels[i]}</span>
        </div>
      ))}
    </div>
  )
}

// النوبات (مستطيلات) مقابل الضوضاء (خط أزرق) والحركة (خط أخضر متقطع)
export function CorrChart({ points, h = 240, labels }: { points: { hour: string; noiseDb: number; movement: number; episode: boolean }[]; h?: number; labels: { limit: string; episode: string; noise: string; imu: string } }) {
  const w = 640, n = points.length, step = w / Math.max(n, 1)
  const y = (v: number) => h - 24 - (v / 110) * (h - 40)
  const line = (k: 'noiseDb' | 'movement', c: string, dash?: boolean) =>
    <path d={points.map((p, i) => `${i ? 'L' : 'M'}${(i * step + step / 2).toFixed(1)} ${y(p[k]).toFixed(1)}`).join(' ')} fill="none" stroke={c} strokeWidth="2.5" strokeDasharray={dash ? '6 4' : undefined} />
  const Key = ({ c, bar, children }: { c: string; bar?: boolean; children: string }) =>
    <span className="row" style={{ gap: 6 }}><i style={{ width: bar ? 14 : 18, height: bar ? 10 : 3, background: c, display: 'inline-block', borderRadius: bar ? 3 : 0 }} />{children}</span>
  return (<>
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto" role="img">
      {points.map((p, i) => p.episode ? <rect key={i} x={i * step} y="8" width={step} height={h - 32} fill="#f7e3e1" rx="6" /> : null)}
      <line x1="0" x2={w} y1={y(70)} y2={y(70)} stroke="#c79a3b" strokeDasharray="3 4" />
      <text x="4" y={y(70) - 4} fontSize="11" fill="#9a7420">{labels.limit}</text>
      {line('noiseDb', '#5c8aa8')}{line('movement', '#6f8f7c', true)}
      {points.map((p, i) => <text key={i} x={i * step + step / 2} y={h - 6} fontSize="12" fill="#6b766f" textAnchor="middle">{p.hour}</text>)}
    </svg>
    <div className="row flex-wrap" style={{ gap: 14, fontSize: 12 }}>
      <Key c="#f7e3e1" bar>{labels.episode}</Key><Key c="#5c8aa8">{labels.noise}</Key><Key c="#6f8f7c">{labels.imu}</Key>
    </div>
  </>)
}
