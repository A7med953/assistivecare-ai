import { Link } from 'react-router-dom'
import { Frown, Meh, Smile, Waves, Zap } from 'lucide-react'
import type { AiAnalysisResult, StressState } from '@/types/api'
import { Chip } from '@/components/ui'
import { useLang, useT, timeAgo } from '@/lib/i18n'
import { paths } from '@/config/paths'
import { env } from '@/config/env'

const TONE = { Calm: 'grn', Elevated: 'amb', High: 'red' } as const
const FACE = { Calm: Smile, Elevated: Meh, High: Frown }

// كارت حالة التوتر (نتيجة نموذج الـ AI على آخر قراءة)
export function StressCard({ analysis, onSimulate }: { analysis: AiAnalysisResult; onSimulate?: (s: StressState) => void }) {
  const t = useT(), lang = useLang((s) => s.lang)
  const st = analysis.stressState, tone = TONE[st], Face = FACE[st]
  return (
    <div className={`card stress ${tone}`}>
      <div className="row items-start">
        <div className={`ico ${tone}`} style={{ width: 64, height: 64 }}><Face /></div>
        <div className="grow">
          <div className="mut">{t.monitor.current} · {timeAgo(analysis.analyzedAt, lang)} · {t.monitor.confidence(Math.round(analysis.confidenceScore * 100))}</div>
          <div className="h1" style={{ fontSize: 28 }}>{t.monitor.states[st]}</div>
          {st !== 'Calm' && <Chip tone={tone} className="mt-1"><Zap />{t.monitor.cause}: {t.monitor.triggers[analysis.predictedTrigger]}</Chip>}
          <div className="mut mt-1.5">{t.monitor.stateText[st]}</div>
        </div>
      </div>
      <div className="row flex-wrap mt-3">
        {onSimulate && env.USE_MOCKS && <>
          <span className="mut" style={{ fontSize: 12 }}>{t.monitor.simulate}</span>
          {(['Calm', 'Elevated', 'High'] as const).map((k) =>
            <button key={k} className={`chip ${k === st ? TONE[k] : ''}`} onClick={() => onSimulate(k)}>{t.monitor.states[k]}</button>)}
        </>}
        <Link to={paths.parent.calming} className="btn sm ghost ms-auto"><Waves />{t.monitor.calmingTools}</Link>
      </div>
    </div>
  )
}
