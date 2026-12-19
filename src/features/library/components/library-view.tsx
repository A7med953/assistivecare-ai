import { useMemo, useState } from 'react'
import { Bookmark, BookmarkCheck, BookOpen, Check } from 'lucide-react'
import { Bar, Button, Chip, CloseBtn, Modal, PageHeader, Spinner } from '@/components/ui'
import { useT } from '@/lib/i18n'
import { useAdvanceProgress, useLibraryState, useMaterials, useToggleSaved } from '../api/library'
import type { EducationalMaterial } from '@/types/api'

export function BookCover({ b, className = '' }: { b: EducationalMaterial; className?: string }) {
  return <div className={`cover ${className}`} style={{ background: b.color }}><small>{b.category}</small><b>{b.title}</b><small>{b.author}</small></div>
}

function BookModal({ b, onClose }: { b: EducationalMaterial; onClose: () => void }) {
  const t = useT()
  const [reading, setReading] = useState(false)
  const lib = useLibraryState().data
  const save = useToggleSaved(), prog = useAdvanceProgress()
  const isSaved = lib?.savedIds.includes(b.materialId), p = lib?.progress[b.materialId] ?? 0
  return (
    <Modal open onClose={onClose}>
      {reading ? <>
        <div className="between"><div className="h2">{b.title}</div><CloseBtn onClick={() => setReading(false)} /></div>
        <div className="reader mt-3"><div className="h3">{t.library.chapter(1, b.chapters?.[0] ?? '')}</div><p>{b.summary}</p><p>{t.library.demoText}</p><p className="note">{t.library.tip}</p></div>
        <Button block className="mt-3.5" disabled={prog.isPending} onClick={() => prog.mutate(b.materialId)}><Check />{t.library.finish} · {p}%</Button>
      </> : <>
        <div className="between"><Chip>{b.category}</Chip><CloseBtn onClick={onClose} /></div>
        <div className="row items-start mt-3" style={{ gap: 16 }}>
          <BookCover b={b} className="w-[120px] flex-none" />
          <div className="col" style={{ gap: 6 }}><div className="h2">{b.title}</div><div className="mut">{b.author} · {t.library.pages(b.pages ?? 0)} · {b.level}</div>
            <p style={{ fontSize: 14 }}>{b.summary}</p><div className="mut">{t.library.progress(p)}</div><Bar pct={p} /></div>
        </div>
        <div className="h3 mt-4">{t.library.chapters}</div>
        <div className="list">{b.chapters?.map((c, i) => <div key={i} className="li"><Chip>{i + 1}</Chip><span className="grow">{c}</span></div>)}</div>
        <div className="row mt-3.5">
          <Button className="grow" onClick={() => setReading(true)}><BookOpen />{t.library.read}</Button>
          <Button variant="ghost" disabled={save.isPending} onClick={() => save.mutate(b.materialId)}>{isSaved ? <BookmarkCheck /> : <Bookmark />}{isSaved ? t.library.isSaved : t.library.save}</Button>
        </div>
      </>}
    </Modal>
  )
}

// مكتبة الكتب: بحث + تصنيفات + محفوظات (مشتركة بين ولي الأمر والطبيب)
export function LibraryView({ title }: { title: string }) {
  const t = useT()
  const books = useMaterials().data
  const lib = useLibraryState().data
  const [cat, setCat] = useState<string>('__all')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<number>()
  const cats = useMemo(() => [...new Set(books?.map((b) => b.category))], [books])
  if (!books) return <Spinner />
  const list = books.filter((b) =>
    (cat === '__all' || b.category === cat || (cat === '__saved' && lib?.savedIds.includes(b.materialId))) &&
    `${b.title} ${b.author}`.toLowerCase().includes(q.trim().toLowerCase()))
  const sel = books.find((b) => b.materialId === open)
  return (
    <div className="col">
      <PageHeader title={title} sub={t.library.sub(books.length)} />
      <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.library.search} />
      <div className="sugs">{[['__all', t.common.all], ...cats.map((c) => [c, c]), ['__saved', t.library.saved]].map(([k, l]) =>
        <button key={k} className={k === cat ? 'on' : ''} onClick={() => setCat(k)}>{l}</button>)}</div>
      <div className="grid gap-3.5 grid-cols-2 md:grid-cols-4 lg:grid-cols-6">
        {list.map((b) => (
          <button key={b.materialId} className="col text-start" onClick={() => setOpen(b.materialId)}>
            <BookCover b={b} />
            <div><div className="h3" style={{ fontSize: 13 }}>{b.title}</div><div className="mut" style={{ fontSize: 12 }}>{t.library.pages(b.pages ?? 0)} · {b.level} {lib?.savedIds.includes(b.materialId) ? '· 🔖' : ''}</div></div>
          </button>))}
        {!list.length && <div className="empty col-span-full">{t.library.none}</div>}
      </div>
      {sel && <BookModal b={sel} onClose={() => setOpen(undefined)} />}
    </div>
  )
}
