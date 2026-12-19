import { RefreshCw, Watch as WatchIcon } from 'lucide-react'
import { useChildId } from '@/lib/auth-store'
import { useLang, useT, timeAgo } from '@/lib/i18n'
import { useChild } from '@/features/children/api/children'
import { useDevice, useSyncDevice, useUpdateDevice } from '@/features/device/api/device'
import { Bar, Button, Card, Chip, Spinner, Toggle } from '@/components/ui'

const FEATURES = ['fallDetection', 'unusualMovement', 'gentleAlerts', 'continuousGps', 'schoolMode'] as const

export default function Devices() {
  const t = useT(), lang = useLang((s) => s.lang), childId = useChildId()
  const d = useDevice(childId).data, child = useChild(childId).data
  const sync = useSyncDevice(childId), upd = useUpdateDevice(childId)
  if (!d) return <Spinner />
  const online = d.connectivityStatus === 'Online'
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="col">
        <div className="row"><div className="ico" style={{ width: 64, height: 64 }}><WatchIcon /></div>
          <div className="grow"><div className="h2">{d.model}</div><div className="mut">{t.devices.linked(child?.fullName ?? '')} · <span dir="ltr">{d.serialNumber}</span></div></div>
          <Chip tone={online ? 'grn' : 'red'}>{online ? t.devices.connected : t.devices.offline}</Chip></div>
        {([[t.devices.battery, d.batteryLevel], [t.devices.signal, d.signalStrength ?? 0], [t.devices.storage, d.storageUsedPct ?? 0]] as const).map(([k, v]) =>
          <div key={k}><div className="between"><span>{k}</span><b>{v}%</b></div><Bar pct={v} /></div>)}
        <div className="mut">{t.devices.lastSync(d.lastSyncAt ? timeAgo(d.lastSyncAt, lang) : '—', d.firmwareVersion)}</div>
        <Button variant="ghost" disabled={sync.isPending} onClick={() => sync.mutate(d.deviceId)}><RefreshCw className={sync.isPending ? 'animate-spin' : ''} />{t.devices.syncNow}</Button>
      </Card>
      <Card><div className="h2">{t.devices.settings}</div>
        {FEATURES.map((f, i) => <div key={f} className="li"><span className="grow">{t.devices.toggles[i]}</span>
          <Toggle on={!!d.features?.[f]} label={t.devices.toggles[i]} onChange={(v) => upd.mutate({ deviceId: d.deviceId, features: { [f]: v } })} /></div>)}
      </Card>
    </div>
  )
}
