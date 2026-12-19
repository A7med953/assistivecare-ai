import { Music, Play, ShieldCheck, Trash2, Upload, Vibrate } from 'lucide-react'
import { useChildId } from '@/lib/auth-store'
import { useT } from '@/lib/i18n'
import { useAudioFiles, useDeleteAudio, useDevice, useUpdateDevice, useUploadAudio, type DeviceSettings } from '@/features/device/api/device'
import { Button, Card, ErrorBox, Icon, PageHeader, Spinner, Toggle } from '@/components/ui'

// كل أدوات التهدئة OFF افتراضيًا (vibration_enabled / audio_enabled = false في الـ schema)
export default function Calming() {
  const t = useT(), childId = useChildId()
  const d = useDevice(childId).data
  const upd = useUpdateDevice(childId)
  const files = useAudioFiles(childId).data
  const upload = useUploadAudio(childId), del = useDeleteAudio(childId)
  if (!d) return <Spinner />
  const set = (b: DeviceSettings) => upd.mutate({ deviceId: d.deviceId, ...b })
  const file = files?.[0]
  return (<>
    <PageHeader title={t.calming.title} sub={t.calming.sub} />
    <div className="note" style={{ background: 'var(--blu-l)' }}><ShieldCheck /><b>{t.calming.protect}</b> {t.calming.protectText}</div>
    <div className="grid gap-4 md:grid-cols-2">
      <Card><div className="row"><Icon tone="blu"><Vibrate /></Icon><div className="grow"><b>{t.calming.vib}</b><div className="mut">{t.calming.vibDesc}</div></div>
        <Toggle on={d.vibrationEnabled} label={t.calming.vib} disabled={upd.isPending} onChange={(v) => set({ vibrationEnabled: v })} /></div>
        <div className="mut mt-2">{d.vibrationEnabled ? t.calming.on : t.calming.off}</div></Card>
      <Card><div className="row"><Icon tone="blu"><Music /></Icon><div className="grow"><b>{t.calming.audio}</b><div className="mut">{t.calming.audioDesc}</div></div>
        <Toggle on={d.audioEnabled} label={t.calming.audio} disabled={upd.isPending} onChange={(v) => set({ audioEnabled: v })} /></div>
        <div className="mut mt-2">{d.audioEnabled ? t.calming.on : t.calming.off}</div>
        <label className="f mt-2.5" style={d.audioEnabled ? undefined : { opacity: 0.5 }}>{t.calming.volume(d.audioVolume ?? 40)}
          <input type="range" min={0} max={80} defaultValue={d.audioVolume ?? 40} disabled={!d.audioEnabled} onMouseUp={(e) => set({ audioVolume: +e.currentTarget.value })} onKeyUp={(e) => set({ audioVolume: +e.currentTarget.value })} /></label></Card>
    </div>
    <Card><div className="h2">{t.calming.rec}</div><div className="mut">{t.calming.recSub}</div>
      <label className="upl"><Upload /><span>{upload.isPending ? t.calming.uploading : file ? `🎵 ${file.title}` : t.calming.upload}</span>
        <input type="file" accept="audio/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) upload.mutate(f); e.target.value = '' }} /></label>
      <ErrorBox error={upload.error} />
      {file && <div className="row"><Button sm variant="ghost"><Play />{t.calming.preview}</Button><Button sm variant="ghost" onClick={() => del.mutate(file.audioId)}><Trash2 />{t.common.remove}</Button></div>}
    </Card>
  </>)
}
