import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { EducationalMaterial, LibraryState } from '@/types/api'

// GET /api/library/materials → الكتب (جدول EducationalMaterial)
export const useMaterials = () =>
  useQuery({ queryKey: ['library', 'materials'], queryFn: async () => (await api.get<EducationalMaterial[]>('/library/materials')).data, staleTime: 10 * 60_000 })

// GET /api/users/me/library → المحفوظات وتقدّم القراءة للمستخدم الحالي
export const useLibraryState = () =>
  useQuery({ queryKey: ['library', 'me'], queryFn: async () => (await api.get<LibraryState>('/users/me/library')).data })

function useLibMutation(fn: (id: number) => Promise<unknown>) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: ['library', 'me'] }) })
}
// PUT /api/users/me/library/saved/{id} → حفظ / إلغاء حفظ
export const useToggleSaved = () => useLibMutation((id) => api.put(`/users/me/library/saved/${id}`))
// POST /api/users/me/library/progress/{id} → خلص فصل (+25٪)
export const useAdvanceProgress = () => useLibMutation((id) => api.post(`/users/me/library/progress/${id}`))
