import { useAuth } from '@/lib/auth-store'
import { useT } from '@/lib/i18n'
import { ChatPanel } from '@/features/chat/components/chat-panel'

export default function ClinicalAi() {
  const t = useT(), user = useAuth((s) => s.user)
  return (
    <div className="lg:h-[calc(100vh-120px)]">
      <ChatPanel title={t.chat.drTitle} sub={t.chat.drSub} welcome={t.chat.drWelcome(user?.fullName ?? '')} suggestions={t.chat.drSuggestions} category="Medical" />
    </div>
  )
}
