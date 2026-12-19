import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, RefreshCw } from 'lucide-react'
import { useChildId } from '@/lib/auth-store'
import { useLang, useT } from '@/lib/i18n'
import { MAX_WATCH_CARDS, useAacCards, useSyncWatchCards } from '@/features/aac/api/aac'
import { Watch } from '@/features/device/components/watch'
import { Button, Card, Chip, ErrorBox, PageHeader, Spinner } from '@/components/ui'

export default function Aac() {
  const t = useT(), lang = useLang((s) => s.lang), childId = useChildId()
  const cards = useAacCards(childId).data
  const sync = useSyncWatchCards(childId)
  const [sel, setSel] = useState<number[]>()
  const [idx, setIdx] = useState(0)
  const [msg, setMsg] = useState('')
  // الاختيار الحالي = الكروت اللي show_on_watch_oled بالترتيب
  useEffect(() => { if (cards && !sel) setSel(cards.filter((c) => c.showOnWatchOled).sort((a, b) => a.displayOrder - b.displayOrder).map((c) => c.cardId)) }, [cards, sel])
  if (!cards || !sel) return <Spinner />

  const saved = cards.filter((c) => c.showOnWatchOled).sort((a, b) => a.displayOrder - b.displayOrder).map((c) => c.cardId)
  const synced = sel.length === MAX_WATCH_CARDS && sel.join() === saved.join() && !sync.isPending
  const toggle = (id: number) => {
    setMsg(''); setIdx(0); sync.reset()
    if (sel.includes(id)) setSel(sel.filter((x) => x !== id))
    else if (sel.length < MAX_WATCH_CARDS) setSel([...sel, id])
    else setMsg(t.aac.max4)
  }
  const shown = sel.map((id) => cards.find((c) => c.cardId === id)!), cur = shown[idx % (shown.length || 1)]
  const move = (d: number) => shown.length && setIdx((idx + d + shown.length) % shown.length)

  return (<>
    <PageHeader title={t.aac.title} sub={t.aac.sub} />
    <div className="grid gap-4 items-start lg:grid-cols-[1fr_360px]">
      <Card><div className="between"><div className="h2">{t.aac.library}</div><Chip tone={sel.length === 4 ? 'grn' : 'amb'}>{t.aac.selected(sel.length)}</Chip></div>
        <div className="grid gap-2.5 mt-3 grid-cols-3 md:grid-cols-4 xl:grid-cols-6">{cards.map((c) => { const i = sel.indexOf(c.cardId); return (
          <button key={c.cardId} className={`aac ${i > -1 ? 'on' : ''}`} aria-pressed={i > -1} onClick={() => toggle(c.cardId)}>
            {i > -1 && <span className="n">{i + 1}</span>}<span style={{ fontSize: 34 }}>{c.iconUrl}</span><span>{c.labelArabic}</span></button>) })}</div>
        {msg && <div className="note mt-3" style={{ background: 'var(--amb-l)', color: '#7a5c1a' }}>{msg}</div>}
        <Button variant="ghost" sm className="mt-3" onClick={() => setMsg(t.aac.newCardDemo)}><Plus />{t.aac.newCard}</Button>
      </Card>
      <Card className="col items-center"><div className="h2">{t.aac.preview}</div><div className="mut" style={{ fontSize: 12 }}>{t.aac.spec}</div>
        <Watch buttons={[t.aac.b1, t.aac.b2, t.aac.b3]}>{cur
          ? <><div style={{ fontSize: 30, lineHeight: 1 }}>{cur.iconUrl}</div><div>{cur.labelArabic}</div><div style={{ fontSize: 10, opacity: 0.7 }}>{(idx % shown.length) + 1}/{shown.length}</div></>
          : t.aac.pick}</Watch>
        <div className="row">
          <Button sm variant="ghost" onClick={() => move(-1)}>{lang === 'ar' ? <ChevronRight /> : <ChevronLeft />}{t.aac.b1}</Button>
          <Button sm variant="ghost" onClick={() => cur && setMsg(t.aac.chose(cur.labelArabic))}>{t.aac.b2}</Button>
          <Button sm variant="ghost" onClick={() => move(1)}>{t.aac.b3}{lang === 'ar' ? <ChevronLeft /> : <ChevronRight />}</Button>
        </div>
        <Button block disabled={sel.length !== 4 || sync.isPending} onClick={() => sync.mutate(sel)}><RefreshCw />{synced ? t.aac.synced : t.aac.sync}</Button>
        {sel.length !== 4 && <div className="mut" style={{ fontSize: 12 }}>{t.aac.need4}</div>}
        <ErrorBox error={sync.error} />
      </Card>
    </div>
  </>)
}
