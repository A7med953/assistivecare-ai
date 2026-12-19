import { useState } from 'react'
import { Info } from 'lucide-react'
import { useChildId } from '@/lib/auth-store'
import { useT } from '@/lib/i18n'
import { useChild } from '@/features/children/api/children'
import { ChatPanel } from '@/features/chat/components/chat-panel'
import { MedsPanel } from '@/features/medications/components/meds-panel'
import { Tabs } from '@/components/ui'

// المساعد (RAG) + جدول الأدوية جنبه
export default function Assistant() {
  const t = useT(), childId = useChildId()
  const name = useChild(childId).data?.fullName.split(' ')[0] ?? ''
  const [tab, setTab] = useState<'chat' | 'meds'>('chat')
  const chat = <ChatPanel title={t.chat.title} sub={t.chat.sub} welcome={t.chat.welcome(name)} suggestions={t.chat.suggestions} category="General" childId={childId} />
  return (<>
    <Tabs className="lg:hidden" value={tab} onChange={setTab} items={[['chat', t.chat.tabChat], ['meds', t.chat.tabMeds]]} />
    <div className="grid gap-[18px] lg:grid-cols-[1fr_340px] lg:h-[calc(100vh-130px)]">
      <div className={tab === 'chat' ? '' : 'hidden lg:block'}>{chat}</div>
      <div className={`col ${tab === 'meds' ? '' : 'hidden lg:flex'}`}><MedsPanel childId={childId} /><div className="card note"><Info />{t.chat.medsNote}</div></div>
    </div>
  </>)
}
