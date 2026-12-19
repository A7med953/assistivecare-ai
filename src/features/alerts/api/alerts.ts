import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { Alert, ObservedState, ParentFeedback } from '@/types/api'

const key = (childId: number) => ['alerts', childId] as const

// GET /api/children/{id}/alerts
export const useAlerts = (childId: number) =>
  useQuery({ queryKey: key(childId), queryFn: async () => (await api.get<Alert[]>(`/children/${childId}/alerts`)).data, enabled: !!childId })

// PATCH /api/alerts/{id}/acknowledge
export function useAcknowledgeAlert(childId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (alertId: number) => api.patch(`/alerts/${alertId}/acknowledge`),
    onSuccess: () => qc.invalidateQueries({ queryKey: key(childId) }),
  })
}

// POST /api/alerts/{id}/feedback → ParentFeedback (لتحسين نموذج الـ AI)
export function useAlertFeedback(childId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (b: { alertId: number; isAccurate: boolean; actualObservedState?: ObservedState; notes?: string }) =>
      (await api.post<ParentFeedback>(`/alerts/${b.alertId}/feedback`, b)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: key(childId) }),
  })
}

// DELETE /api/alerts/{id}/feedback → تعديل التقييم
export function useClearFeedback(childId: number) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (alertId: number) => api.delete(`/alerts/${alertId}/feedback`), onSuccess: () => qc.invalidateQueries({ queryKey: key(childId) }) })
}
