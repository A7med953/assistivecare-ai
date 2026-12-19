import { useEffect, useRef, useState } from 'react'
import { BookMarked, RotateCcw, Send, ShieldAlert } from 'lucide-react'
import { Button, ErrorBox, PageHeader } from '@/components/ui'
import { useT } from '@/lib/i18n'
import { useClearChat, useMessages, useSendMessage, useStartSession } from '../api/chat'
import type { ChatSession } from '@/types/api'

interface Props { title: string; sub: string; welcome: string; suggestions: string[]; category: ChatSession['consultationCategory']; childId?: number; compact?: boolean }

// شات المساعد (RAG): بيعرض المصادر تحت كل رد + إخلاء مسؤولية طبي
export function ChatPanel({ title, sub, welcome, suggestions, category, childId, compact }: Props) {
  const t = useT()
  const start = useStartSession()
  const [sessionId, setSessionId] = useState<number>()
  const msgs = useMessages(sessionId)
  const send = useSendMessage(sessionId)
  const clear = useClearChat(sessionId)
  const [q, setQ] = useState('')
  const [pending, setPending] = useState<string>()
  const box = useRef<HTMLDivElement>(null)

  // جلسة واحدة لكل مستخدم (POST /chat/sessions)
  useEffect(() => { start.mutate({ childId, consultationCategory: category }, { onSuccess: (s) => setSessionId(s.sessionId) }) // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' }) }, [msgs.data, pending])

  const ask = (text: string) => {
    text = text.trim(); if (!text || !sessionId || send.isPending) return
    setQ(''); setPending(text)
    send.mutate(text, { onSettled: () => setPending(undefined) })
  }
  return (
    <div className="col h-full" style={{ gap: 10 }}>
      {!compact && <PageHeader title={title} sub={sub} actions={<Button variant="ghost" sm onClick={() => clear.mutate()}><RotateCcw />{t.chat.newChat}</Button>} />}
      <div className="disclaimer"><ShieldAlert /><span><b>{t.chat.disclaimer}</b> {t.chat.disclaimerText}</span></div>
      <div ref={box} className="chat card flex-1" style={{ background: 'var(--bg)', minHeight: 300 }} aria-live="polite">
        <div className="msg bot">{welcome}</div>
        {msgs.data?.map((m) => m.senderType === 'User'
          ? <div key={m.messageId} className="msg me">{m.content}</div>
          : <div key={m.messageId} className="msg bot">{m.content}
              {!!m.sources?.length && <div className="src"><span><BookMarked /> <b>{t.chat.sources}</b></span>{m.sources.map((s, i) => <span key={s.sourceId}>[{i + 1}] {s.title}</span>)}</div>}
            </div>)}
        {pending && <><div className="msg me">{pending}</div><div className="typing">{t.chat.typing}</div></>}
      </div>
      <ErrorBox error={send.error} />
      <div className="sugs">{suggestions.map((s) => <button key={s} onClick={() => ask(s)}>{s}</button>)}</div>
      <form className="row" onSubmit={(e) => { e.preventDefault(); ask(q) }}>
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.chat.placeholder} autoComplete="off" />
        <Button type="submit" aria-label={t.common.send} disabled={!sessionId}><Send /></Button>
      </form>
    </div>
  )
}
