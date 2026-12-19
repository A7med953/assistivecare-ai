import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { MedicationLog, MedicationSchedule } from '@/types/api'

export interface TodayDose { medication: MedicationSchedule; log: MedicationLog }
const key = (childId: number) => ['meds', childId, 'today'] as const

// GET /api/children/{id}/medications/today → جرعات النهارده مع حالتها
export const useTodayDoses = (childId: number) =>
  useQuery({ queryKey: key(childId), queryFn: async () => (await api.get<TodayDose[]>(`/children/${childId}/medications/today`)).data, enabled: !!childId })

// PATCH /api/medication-logs/{id}  body: { status }
export function useMarkDose(childId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ medLogId, status }: { medLogId: number; status: MedicationLog['status'] }) => api.patch(`/medication-logs/${medLogId}`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: key(childId) }),
  })
}
