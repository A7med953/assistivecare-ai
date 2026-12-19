import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { Smartwatch, WatchAudioFile } from '@/types/api'

const key = (childId: number) => ['device', childId] as const

// GET /api/children/{id}/device → الساعة المربوطة بالطفل
export const useDevice = (childId: number) =>
  useQuery({ queryKey: key(childId), queryFn: async () => (await api.get<Smartwatch>(`/children/${childId}/device`)).data, enabled: !!childId })

// PATCH /api/devices/{deviceId}/settings → اهتزاز/صوت/وضع الضياع
export type DeviceSettings = Partial<Pick<Smartwatch, 'vibrationEnabled' | 'vibrationIntensity' | 'audioEnabled' | 'isLostMode' | 'emergencyDisplayText' | 'emergencyPhone' | 'audioVolume'>> & { features?: Partial<NonNullable<Smartwatch['features']>> }
export function useUpdateDevice(childId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ deviceId, ...body }: DeviceSettings & { deviceId: number }) => (await api.patch<Smartwatch>(`/devices/${deviceId}/settings`, body)).data,
    onSuccess: (d) => qc.setQueryData(key(childId), d),
  })
}

// POST /api/children/{id}/audio (multipart/form-data) → WatchAudioFile
export function useUploadAudio(childId: number) {
  const qc = useQueryClient()
  return useMutation({
    onSuccess: () => qc.invalidateQueries({ queryKey: ['audio', childId] }),
    mutationFn: async (file: File) => {
      const fd = new FormData(); fd.append('file', file); fd.append('audioType', 'Calming'); fd.append('title', file.name)
      return (await api.post<WatchAudioFile>(`/children/${childId}/audio`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })).data
    },
  })
}

// POST /api/devices/{id}/sync → مزامنة يدوية
export function useSyncDevice(childId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (deviceId: number) => (await api.post<Smartwatch>(`/devices/${deviceId}/sync`)).data,
    onSuccess: (d) => qc.setQueryData(key(childId), d),
  })
}
// GET /api/children/{id}/audio → التسجيلات المرفوعة · DELETE /api/audio/{id}
export const useAudioFiles = (childId: number) =>
  useQuery({ queryKey: ['audio', childId], queryFn: async () => (await api.get<WatchAudioFile[]>(`/children/${childId}/audio`)).data })
export function useDeleteAudio(childId: number) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (id: number) => api.delete(`/audio/${id}`), onSuccess: () => qc.invalidateQueries({ queryKey: ['audio', childId] }) })
}
