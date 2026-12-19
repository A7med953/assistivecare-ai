import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell, Bot, CalendarDays, ChartLine, FileText, FlaskConical, HeartPulse, Languages, LayoutDashboard, LayoutGrid,
  Library, LogOut, MapPin, Pill, Settings, ShieldCheck, Siren, UserRound, Users, Watch, Waves, type LucideIcon,
} from 'lucide-react'
import { paths } from '@/config/paths'
import { useAuth } from '@/lib/auth-store'
import { useLang, useT, locale } from '@/lib/i18n'
import { useAlerts } from '@/features/alerts/api/alerts'
import { useMedicalAlerts } from '@/features/doctor/api/doctor'
import { Chip } from '@/components/ui'

type Dict = ReturnType<typeof useT>
type Item = { to: string; label: (t: Dict) => string; icon: LucideIcon; badge?: 'alerts' | 'ai' } | { sec: (t: Dict) => string }

const PARENT: Item[] = [
  { to: paths.parent.dashboard, label: (t) => t.nav.dashboard, icon: LayoutDashboard },
  { to: paths.parent.monitor, label: (t) => t.nav.monitor, icon: HeartPulse },
  { to: paths.parent.analytics, label: (t) => t.nav.analytics, icon: ChartLine },
  { to: paths.parent.alerts, label: (t) => t.nav.alerts, icon: Bell, badge: 'alerts' },
  { to: paths.parent.safety, label: (t) => t.nav.safety, icon: MapPin },
  { to: paths.parent.child, label: (t) => t.nav.child, icon: UserRound },
  { sec: (t) => t.nav.secWatch },
  { to: paths.parent.aac, label: (t) => t.nav.aac, icon: LayoutGrid },
  { to: paths.parent.calming, label: (t) => t.nav.calming, icon: Waves },
  { to: paths.parent.devices, label: (t) => t.nav.devices, icon: Watch },
  { sec: (t) => t.nav.secAi },
  { to: paths.parent.assistant, label: (t) => t.nav.assistant, icon: Bot, badge: 'ai' },
  { to: paths.parent.library, label: (t) => t.nav.library, icon: Library },
  { to: paths.parent.reports, label: (t) => t.nav.reports, icon: FileText },
  { sec: (t) => t.nav.secSettings },
  { to: paths.parent.settings, label: (t) => t.nav.settings, icon: Settings },
]
const DOCTOR: Item[] = [
  { to: paths.doctor.overview, label: (t) => t.nav.overview, icon: LayoutDashboard },
  { to: paths.doctor.patients, label: (t) => t.nav.patients, icon: Users },
  { to: paths.doctor.appointments, label: (t) => t.nav.appointments, icon: CalendarDays },
  { to: paths.doctor.alerts, label: (t) => t.nav.medAlerts, icon: Siren, badge: 'alerts' },
  { sec: (t) => t.nav.secRecord },
  { to: paths.doctor.rx, label: (t) => t.nav.rx, icon: Pill },
  { to: paths.doctor.labs, label: (t) => t.nav.labs, icon: FlaskConical },
  { to: paths.doctor.reports, label: (t) => t.nav.medReports, icon: FileText },
  { sec: (t) => t.nav.secTools },
  { to: paths.doctor.ai, label: (t) => t.nav.clinicalAi, icon: Bot, badge: 'ai' },
  { to: paths.doctor.library, label: (t) => t.nav.references, icon: Library },
  { to: paths.doctor.settings, label: (t) => t.nav.settings, icon: Settings },
]

// عدد التنبيهات اللي محتاجة انتباه (بيظهر جنب "التنبيهات")
function useBadge(portal: 'parent' | 'doctor') {
  const childId = useAuth((s) => s.childId) ?? 1
  const parent = useAlerts(portal === 'parent' ? childId : 0)
  const doctor = useMedicalAlerts()
  return portal === 'parent'
    ? (parent.data ?? []).filter((a) => a.status === 'New').length
    : (doctor.data ?? []).filter((a) => a.severity === 'Critical' && !a.reviewed).length
}

export function DashboardLayout({ portal }: { portal: 'parent' | 'doctor' }) {
  const t = useT()
  const { lang, toggle } = useLang()
  const { user, logout } = useAuth()
  const nav = useNavigate()
  const { pathname } = useLocation()
  const items = portal === 'parent' ? PARENT : DOCTOR
  const badge = useBadge(portal)
  const current = items.find((i) => 'to' in i && pathname.startsWith(i.to))
  const title = pathname.startsWith(paths.doctor.patients + '/') ? t.nav.patientFile : current && 'to' in current ? current.label(t) : ''
  const alertsPath = portal === 'parent' ? paths.parent.alerts : paths.doctor.alerts
  const today = new Date().toLocaleDateString(locale(lang), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="app">
      <aside className="side">
        <div className="brand"><div className="ico"><ShieldCheck size={20} /></div><span>AssistiveCare AI</span></div>
        {portal === 'doctor' && <div className="sub">{t.nav.portalDoctor}</div>}
        {items.map((i, k) => 'sec' in i
          ? <div key={k} className="sec">{i.sec(t)}</div>
          : <NavLink key={i.to} to={i.to} title={i.label(t)} className={({ isActive }) => `nav ${isActive ? 'on' : ''}`}>
              <i.icon /><span>{i.label(t)}</span>
              {i.badge === 'alerts' && badge > 0 && <Chip tone="red">{badge}</Chip>}
              {i.badge === 'ai' && <Chip>AI</Chip>}
            </NavLink>)}
        <div className="flex-1" />
        <button className="nav" onClick={toggle}><Languages /><span>{t.common.switchLang}</span></button>
        <button className="nav" onClick={() => { logout(); nav(paths.login) }}><LogOut /><span>{t.common.logout}</span></button>
      </aside>
      <div className="min-w-0">
        <header className="top">
          <div className="grow"><div className="h2">{title}</div><div className="mut">{today}</div></div>
          <input className="input" placeholder={portal === 'parent' ? t.nav.searchRecords : t.nav.searchPatient} />
          <button className="btn ghost sm" onClick={toggle} aria-label="language"><Languages />{lang === 'ar' ? 'EN' : 'ع'}</button>
          <NavLink to={alertsPath} className="ico relative" aria-label={t.nav.alerts}>
            <Bell />{badge > 0 && <span className="absolute top-1.5 end-2 w-2 h-2 rounded-full bg-red" />}
          </NavLink>
          <NavLink to={portal === 'parent' ? paths.parent.settings : paths.doctor.settings} className="row">
            <div className="av" style={portal === 'doctor' ? { background: 'var(--pri)' } : undefined}>{user?.fullName.replace('د. ', '').replace('Dr. ', '')[0]}</div>
            <div className="hidden md:block"><div className="h3">{user?.fullName}</div><div className="mut">{user?.role ? t.roles[user.role] : ''}</div></div>
          </NavLink>
        </header>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  )
}
