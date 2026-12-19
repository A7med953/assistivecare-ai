import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import { env } from '@/config/env'
import { getTelemetryHub } from '@/lib/signalr'
import type { LiveReadingMessage, PhysiologicalReading, AiAnalysisResult, MovementReading, StressState } from '@/types/api'

const latestKey = (childId: number) => ['readings', childId, 'latest'] as const

// GET /api/children/{id}/readings/latest → آخر قراءة + تحليل الـ AI
export function useLatestReading(childId: number) {
  return useQuery({
    queryKey: latestKey(childId),
    queryFn: async () => (await api.get<LiveReadingMessage>(`/children/${childId}/readings/latest`)).data,
    enabled: !!childId,
    // مع المحاكاة بنعمل polling؛ مع .NET الحقيقي بيوصل التحديث من SignalR
    refetchInterval: env.USE_MOCKS ? 2500 : false,
  })
}

// يشترك في SignalR ويحدّث الكاش أول ما قراءة جديدة توصل
export function useLiveReadings(childId: number) {
  const qc = useQueryClient()
  useEffect(() => {
    if (env.USE_MOCKS || !childId) return
    const hub = getTelemetryHub()
    const onReading = (msg: LiveReadingMessage) => qc.setQueryData(latestKey(childId), msg)
    hub.on('ReadingReceived', onReading)
    if (hub.state === 'Disconnected') hub.start().then(() => hub.invoke('JoinChild', childId)).catch(console.error)
    return () => hub.off('ReadingReceived', onReading)
  }, [childId, qc])
}

export interface TimeSeries { readings: PhysiologicalReading[]; analyses: AiAnalysisResult[]; movements: MovementReading[] }
// GET /api/children/{id}/readings?from=&to= → للتحليلات
export const useReadingsRange = (childId: number, from: string, to: string) =>
  useQuery({ queryKey: ['readings', childId, from, to], queryFn: async () => (await api.get<TimeSeries>(`/children/${childId}/readings`, { params: { from, to } })).data, enabled: !!childId })

// خاص بالديمو: تغيير حالة المحاكاة (الـ backend الحقيقي مش هيبقى فيه الـ endpoint ده)
export function useSimulateStress(childId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (state: StressState) => (await api.post<LiveReadingMessage>(`/children/${childId}/simulate-stress`, { state })).data,
    onSuccess: (d) => qc.setQueryData(latestKey(childId), d),
  })
}
