// مكونات واجهة صغيرة مشتركة (مبنية على globals.css + Tailwind)
import { useEffect, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { ApiError } from '@/lib/api-client'
import { useT } from '@/lib/i18n'

export type Tone = '' | 'red' | 'amb' | 'blu' | 'grn'

export const Card = ({ className = '', ...p }: HTMLAttributes<HTMLDivElement>) => <div className={`card ${className}`} {...p} />

type Variant = 'primary' | 'ghost' | 'red'
export const Button = ({ variant = 'primary', sm, block, className = '', type = 'button', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; sm?: boolean; block?: boolean }) =>
  <button type={type} className={`btn ${variant === 'primary' ? '' : variant} ${sm ? 'sm' : ''} ${block ? 'btn-block' : ''} ${className}`} {...p} />

export const Chip = ({ tone = '', className = '', ...p }: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) =>
  <span className={`chip ${tone} ${className}`} {...p} />

export const Icon = ({ tone = '', size, children }: { tone?: Tone; size?: number; children: ReactNode }) =>
  <div className={`ico ${tone}`} style={size ? { width: size, height: size } : undefined}>{children}</div>

export const Toggle = ({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) =>
  <button type="button" role="switch" className={`tog ${on ? 'on' : ''}`} aria-label={label} aria-checked={on} disabled={disabled} onClick={() => onChange(!on)} />

export const Bar = ({ pct, color }: { pct: number; color?: string }) =>
  <div className="bar"><i style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: color }} /></div>

export function Spinner() {
  const t = useT()
  return <div className="empty">{t.common.loading}</div>
}

export const PageHeader = ({ title, sub, actions }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode }) =>
  <div className="between flex-wrap"><div><div className="h1">{title}</div>{sub && <div className="mut">{sub}</div>}</div>{actions}</div>

// اختيار واحد من مجموعة (تبويبات)
export function Tabs<K extends string>({ value, onChange, items, className = '' }: { value: K; onChange: (k: K) => void; items: [K, ReactNode][]; className?: string }) {
  return <div className={`tabs ${className}`} role="tablist">{items.map(([k, l]) =>
    <button key={k} type="button" role="tab" aria-selected={value === k} className={value === k ? 'on' : ''} onClick={() => onChange(k)}>{l}</button>)}</div>
}

export function Modal({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc)
  }, [open, onClose])
  if (!open) return null
  return <div className="modal" role="dialog" aria-modal onClick={(e) => e.target === e.currentTarget && onClose()}><div className="card">{children}</div></div>
}
export function CloseBtn({ onClick }: { onClick: () => void }) {
  const t = useT()
  return <button type="button" onClick={onClick} aria-label={t.common.close}><X size={20} /></button>
}

export const Table = ({ head, children }: { head: ReactNode[]; children: ReactNode }) =>
  <div className="tw"><table className="tbl"><thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>

// يعرض رسالة الخطأ اللي جاية من ProblemDetails
export function ErrorBox({ error }: { error: unknown }) {
  const t = useT()
  if (!error) return null
  const msg = error instanceof ApiError
    ? [error.message, ...Object.values(error.fieldErrors ?? {}).flat()].join(' — ')
    : t.common.unexpected
  return <div className="note" style={{ background: 'var(--red-l)', color: 'var(--red)' }}>{msg}</div>
}

// صفحة بتستنى بيانات: تحميل / خطأ / المحتوى
export function Async<T>({ q, children }: { q: { data?: T; isLoading: boolean; error: unknown }; children: (d: T) => ReactNode }) {
  if (q.isLoading) return <Spinner />
  if (q.data === undefined) return <ErrorBox error={q.error ?? new Error()} />
  return <>{children(q.data)}</>
}
