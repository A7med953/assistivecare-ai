import { useEffect, useState, type MouseEvent } from 'react'
import { Navigation, Save, Siren } from 'lucide-react'
import { useChildId } from '@/lib/auth-store'
import { useT } from '@/lib/i18n'
import { useChild } from '@/features/children/api/children'
import { useSafeZones, useSaveZone } from '@/features/safe-zones/api/zones'
import { useDevice, useUpdateDevice } from '@/features/device/api/device'
import { Watch } from '@/features/device/components/watch'
import { Button, Card, Chip, ErrorBox, PageHeader, Spinner, Toggle } from '@/components/ui'
import type { SafeZone } from '@/types/api'

// ملاحظة: في الديمو الخريطة رسم بسيط، و centerLat/centerLng = نسبة مئوية من الخريطة.
// مع الـ backend الحقيقي هنستخدم Leaflet/Google Maps بإحداثيات GPS حقيقية.
export default function Safety() {
  const t = useT(), childId = useChildId()
  const child = useChild(childId).data
  const zones = useSafeZones(childId).data
  const saveZone = useSaveZone(childId)
  const device = useDevice(childId).data
  const upd = useUpdateDevice(childId)
  const [zid, setZid] = useState<number>()
  const [draft, setDraft] = useState<SafeZone>()
  const [lost, setLost] = useState({ phone: '', msg: '' })
  const [saved, setSaved] = useState(false)
  const [dirty, setDirty] = useState(false)

  // لما البيانات تتجدد (مثلًا تغيير اللغة) نحدّث المسودة طالما المستخدم معدّلش فيها
  useEffect(() => { if (zones && !dirty) { const z = zones.find((x) => x.zoneId === (zid ?? 2)) ?? zones[0]; setZid(z.zoneId); setDraft(z) } }, [zones, zid, dirty])
  useEffect(() => { if (device) setLost({ phone: device.emergencyPhone ?? '', msg: device.emergencyDisplayText ?? '' }) }, [device])
  if (!zones || !device || !draft) return <Spinner />

  const edit = (p: Partial<SafeZone>) => { setDraft({ ...draft, ...p }); setSaved(false); setDirty(true) }
  const onMap = (e: MouseEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect()
    edit({ centerLng: Math.round(((e.clientX - b.left) / b.width) * 100), centerLat: Math.round(((e.clientY - b.top) / b.height) * 100) })
  }
  const px = Math.round(draft.radiusMeters * 0.6) // مقياس تقريبي متر ← بكسل
  const setLostMode = (on: boolean) => upd.mutate({ deviceId: device.deviceId, isLostMode: on, emergencyPhone: lost.phone, emergencyDisplayText: lost.msg })

  return (<>
    <PageHeader title={t.safety.title} sub={t.safety.sub} actions={<Chip tone="grn"><Navigation />{t.safety.gps}</Chip>} />
    {device.isLostMode && <Card className="lostbar"><div className="row">
      <div className="ico" style={{ background: '#fff', color: 'var(--red)' }}><Siren /></div>
      <div className="grow"><b>{t.safety.lostOn}</b><div style={{ fontSize: 13 }}>{t.safety.lostOnSub}</div></div>
      <Button sm style={{ background: '#fff', color: 'var(--red)' }} onClick={() => setLostMode(false)}>{t.safety.stop}</Button></div></Card>}
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <div className="col">
        <div className="map" style={{ height: 420 }} onClick={onMap} dir="ltr" role="application" aria-label={t.safety.zone}>
          <div className="zone-ring" style={{ width: px * 2, height: px * 2, left: `calc(${draft.centerLng}% - ${px}px)`, top: `calc(${draft.centerLat}% - ${px}px)` }}><span>{draft.zoneName}</span></div>
          <div className="pin" style={{ left: `calc(${Math.min(92, draft.centerLng + 9)}% - 22px)`, top: `calc(${Math.min(88, draft.centerLat + 6)}% - 22px)` }}>{child?.fullName[0]}</div>
        </div>
        <Card><div className="h2">{t.safety.zone}</div>
          <div className="grid gap-3 mt-2 md:grid-cols-2">
            <label className="f">{t.safety.zoneName}<input className="input" value={draft.zoneName} onChange={(e) => edit({ zoneName: e.target.value })} /></label>
            <label className="f">{t.safety.radius(draft.radiusMeters)}<input type="range" min={40} max={400} step={10} value={draft.radiusMeters} onChange={(e) => edit({ radiusMeters: +e.target.value })} /></label>
          </div>
          <div className="row mt-2.5">
            <Button sm disabled={saveZone.isPending} onClick={() => saveZone.mutate(draft, { onSuccess: () => { setSaved(true); setDirty(false) } })}><Save />{t.safety.saveZone}</Button>
            {saved && <span className="mut">{t.safety.zoneSaved}</span>}
          </div>
          <ErrorBox error={saveZone.error} />
        </Card>
      </div>
      <div className="col">
        <Card className="lostcard"><div className="h2" style={{ color: 'var(--red)' }}><Siren size={18} />{t.safety.lost}</div><div className="mut">{t.safety.lostSub}</div>
          <label className="f mt-2.5">{t.safety.phone}<input className="input" dir="ltr" value={lost.phone} onChange={(e) => setLost({ ...lost, phone: e.target.value })} /></label>
          <label className="f mt-2">{t.safety.msg}<textarea className="input" style={{ minHeight: 70 }} maxLength={60} value={lost.msg} onChange={(e) => setLost({ ...lost, msg: e.target.value })} /></label>
          <div className="mut" style={{ fontSize: 12 }}>{t.safety.max} · {lost.msg.length}/60</div>
          <Watch><div style={{ fontSize: 11 }}>{lost.msg}</div><div style={{ fontSize: 13, marginTop: 4 }}>☎ {lost.phone}</div></Watch>
          <Button variant="red" block className="lostbtn" disabled={upd.isPending} onClick={() => setLostMode(!device.isLostMode)}><Siren />{device.isLostMode ? t.safety.disable : t.safety.enable}</Button>
        </Card>
        <Card><div className="h2">{t.safety.zones}</div>
          <div className="list">{zones.map((z) => (
            <div key={z.zoneId} className="li">
              <button className="grow text-start" onClick={() => { setZid(z.zoneId); setDraft(z); setSaved(false); setDirty(false) }}>
                <span style={z.zoneId === zid ? { color: 'var(--pri-d)', fontWeight: 700 } : undefined}>{z.zoneName}</span><div className="mut">{t.safety.meters(z.radiusMeters)}</div></button>
              <Toggle on={z.isActive} label={z.zoneName} onChange={(v) => saveZone.mutate({ ...z, isActive: v })} />
            </div>))}</div>
        </Card>
      </div>
    </div>
  </>)
}
