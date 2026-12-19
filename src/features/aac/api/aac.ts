import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { AacCard } from '@/types/api'

export const MAX_WATCH_CARDS = 4 // شاشة الـ OLED بتعرض 4 كروت بس
const key = (childId: number) => ['aac', childId] as const

// GET /api/children/{id}/aac-cards
export const useAacCards = (childId: number) =>
  useQuery({ queryKey: key(childId), queryFn: async () => (await api.get<AacCard[]>(`/children/${childId}/aac-cards`)).data, enabled: !!childId })

// PUT /api/children/{id}/aac-cards/watch  body: { cardIds: number[] } → الـ backend يحدّث show_on_watch_oled و display_order ويبعت للساعة
export function useSyncWatchCards(childId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (cardIds: number[]) => api.put(`/children/${childId}/aac-cards/watch`, { cardIds }),
    onSuccess: () => qc.invalidateQueries({ queryKey: key(childId) }),
  })
}
