import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { ChatMessage, ChatSession } from '@/types/api'

// POST /api/chat/sessions → جلسة جديدة
export const useStartSession = () =>
  useMutation({ mutationFn: async (b: { childId?: number; consultationCategory: ChatSession['consultationCategory'] }) => (await api.post<ChatSession>('/chat/sessions', b)).data })

export const useMessages = (sessionId?: number) =>
  useQuery({ queryKey: ['chat', sessionId], queryFn: async () => (await api.get<ChatMessage[]>(`/chat/sessions/${sessionId}/messages`)).data, enabled: !!sessionId })

// POST /api/chat/sessions/{id}/messages → رد المساعد ومعاه sources (RAG)
export function useSendMessage(sessionId?: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (content: string) => (await api.post<ChatMessage>(`/chat/sessions/${sessionId}/messages`, { content })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['chat', sessionId] }),
  })
}

// DELETE /api/chat/sessions/{id}/messages → محادثة جديدة
export function useClearChat(sessionId?: number) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: () => api.delete(`/chat/sessions/${sessionId}/messages`), onSuccess: () => qc.setQueryData(['chat', sessionId], []) })
}
