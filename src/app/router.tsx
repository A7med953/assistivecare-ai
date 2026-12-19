import { lazy, Suspense, type ReactNode } from 'react'
import { createHashRouter, Navigate, RouterProvider } from 'react-router-dom'
import { paths } from '@/config/paths'
import { useAuth } from '@/lib/auth-store'
import { DashboardLayout } from '@/components/layouts/dashboard-layout'
import { Spinner } from '@/components/ui'
import type { RoleName } from '@/types/api'

// كل صفحة بتتحمّل لما تتفتح بس (code splitting)
const page = (load: () => Promise<{ default: React.ComponentType }>) => { const C = lazy(load); return <Suspense fallback={<Spinner />}><C /></Suspense> }

// حماية الصفحات حسب الدور (Role جاي من الـ JWT بتاع .NET)
function Protected({ role, children }: { role: RoleName; children: ReactNode }) {
  const user = useAuth((s) => s.user)
  if (!user) return <Navigate to={paths.login} replace />
  if (user.role !== role) return <Navigate to={user.role === 'Doctor' ? paths.doctor.root : paths.parent.root} replace />
  return children
}
function Home() {
  const user = useAuth((s) => s.user)
  return <Navigate to={!user ? paths.login : user.role === 'Doctor' ? paths.doctor.root : paths.parent.root} replace />
}

// HashRouter عشان الموقع يشتغل على GitHub Pages من غير إعدادات سيرفر
const router = createHashRouter([
  { path: '/', element: <Home /> },
  { path: paths.login, element: page(() => import('./routes/auth/login')) },
  {
    path: paths.parent.root,
    element: <Protected role="Parent"><DashboardLayout portal="parent" /></Protected>,
    children: [
      { index: true, element: <Navigate to={paths.parent.dashboard} replace /> },
      { path: 'dashboard', element: page(() => import('./routes/parent/dashboard')) },
      { path: 'monitor', element: page(() => import('./routes/parent/monitor')) },
      { path: 'analytics', element: page(() => import('./routes/parent/analytics')) },
      { path: 'alerts', element: page(() => import('./routes/parent/alerts')) },
      { path: 'safety', element: page(() => import('./routes/parent/safety')) },
      { path: 'child', element: page(() => import('./routes/parent/child')) },
      { path: 'aac', element: page(() => import('./routes/parent/aac')) },
      { path: 'calming', element: page(() => import('./routes/parent/calming')) },
      { path: 'devices', element: page(() => import('./routes/parent/devices')) },
      { path: 'assistant', element: page(() => import('./routes/parent/assistant')) },
      { path: 'library', element: page(() => import('./routes/parent/library')) },
      { path: 'reports', element: page(() => import('./routes/parent/reports')) },
      { path: 'settings', element: page(() => import('./routes/parent/settings')) },
    ],
  },
  {
    path: paths.doctor.root,
    element: <Protected role="Doctor"><DashboardLayout portal="doctor" /></Protected>,
    children: [
      { index: true, element: <Navigate to={paths.doctor.overview} replace /> },
      { path: 'overview', element: page(() => import('./routes/doctor/overview')) },
      { path: 'patients', element: page(() => import('./routes/doctor/patients')) },
      { path: 'patients/:id', element: page(() => import('./routes/doctor/patient')) },
      { path: 'appointments', element: page(() => import('./routes/doctor/appointments')) },
      { path: 'alerts', element: page(() => import('./routes/doctor/alerts')) },
      { path: 'rx', element: page(() => import('./routes/doctor/rx')) },
      { path: 'labs', element: page(() => import('./routes/doctor/labs')) },
      { path: 'reports', element: page(() => import('./routes/doctor/reports')) },
      { path: 'ai', element: page(() => import('./routes/doctor/ai')) },
      { path: 'library', element: page(() => import('./routes/doctor/library')) },
      { path: 'settings', element: page(() => import('./routes/doctor/settings')) },
    ],
  },
  { path: '*', element: <Home /> },
])

export const AppRouter = () => <RouterProvider router={router} />
