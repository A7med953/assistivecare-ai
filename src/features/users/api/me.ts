import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import { useAuth } from '@/lib/auth-store'
import type { User, UserSettings } from '@/types/api'

// PATCH /api/users/me → تعديل الاسم والإيميل
export function useUpdateMe() {
  return useMutation({
    mutationFn: async (b: Partial<Pick<User, 'fullName' | 'email'>>) => (await api.patch<User>('/users/me', b)).data,
    onSuccess: (user) => useAuth.setState({ user }),
  })
}
// GET/PUT /api/users/me/settings → تفضيلات الإشعارات
export const useMySettings = () => useQuery({ queryKey: ['me', 'settings'], queryFn: async () => (await api.get<UserSettings>('/users/me/settings')).data })
export function useSaveSettings() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (s: UserSettings) => api.put('/users/me/settings', s), onSuccess: (_, s) => qc.setQueryData(['me', 'settings'], s) })
}
