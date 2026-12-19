import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { LocationLog, SafeZone } from '@/types/api'

const key = (childId: number) => ['zones', childId] as const

export const useSafeZones = (childId: number) =>
  useQuery({ queryKey: key(childId), queryFn: async () => (await api.get<SafeZone[]>(`/children/${childId}/safe-zones`)).data, enabled: !!childId })

export const useLatestLocation = (childId: number) =>
  useQuery({ queryKey: ['location', childId], queryFn: async () => (await api.get<LocationLog>(`/children/${childId}/location/latest`)).data, enabled: !!childId, refetchInterval: 15_000 })

// POST جديدة، PUT تعديل
export function useSaveZone(childId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (z: Omit<SafeZone, 'zoneId' | 'createdByUserId'> & { zoneId?: number }) =>
      z.zoneId ? (await api.put<SafeZone>(`/safe-zones/${z.zoneId}`, z)).data : (await api.post<SafeZone>(`/children/${childId}/safe-zones`, z)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: key(childId) }),
  })
}
