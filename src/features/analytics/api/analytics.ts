import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { CorrelationPoint, DashboardSummary, StressEvent, TriggerStat } from '@/types/api'

// GET /api/children/{id}/dashboard → ملخص لوحة التحكم (خطوات + رؤى AI + نبض 12 ساعة)
export const useDashboard = (childId: number) =>
  useQuery({ queryKey: ['dashboard', childId], queryFn: async () => (await api.get<DashboardSummary>(`/children/${childId}/dashboard`)).data })

// GET /api/children/{id}/analytics/correlation?range=day → الضوضاء والحركة والنوبات بالساعة
export const useCorrelation = (childId: number, range: 'day' | 'week' | 'month') =>
  useQuery({ queryKey: ['analytics', childId, 'corr', range], queryFn: async () => (await api.get<CorrelationPoint[]>(`/children/${childId}/analytics/correlation`, { params: { range } })).data })

// GET /api/children/{id}/analytics/triggers → نسبة كل محفز
export const useTriggerStats = (childId: number) =>
  useQuery({ queryKey: ['analytics', childId, 'triggers'], queryFn: async () => (await api.get<TriggerStat[]>(`/children/${childId}/analytics/triggers`)).data })

// GET /api/children/{id}/stress-events?from=yyyy-mm-dd&to=yyyy-mm-dd → سجل النوبات للتقارير
export const useStressEvents = (childId: number, from: string, to: string) =>
  useQuery({ queryKey: ['stress-events', childId, from, to], queryFn: async () => (await api.get<StressEvent[]>(`/children/${childId}/stress-events`, { params: { from, to } })).data })
