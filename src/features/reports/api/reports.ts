import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { ExportedReport } from '@/types/api'

export const useReports = (childId: number) =>
  useQuery({ queryKey: ['reports', childId], queryFn: async () => (await api.get<ExportedReport[]>(`/children/${childId}/reports`)).data, enabled: !!childId })

// POST /api/children/{id}/reports → الـ backend يولّد الملف ويرجع file_url
export function useGenerateReport(childId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (b: { reportType: ExportedReport['reportType']; fileFormat: ExportedReport['fileFormat']; startDate: string; endDate: string }) =>
      (await api.post<ExportedReport>(`/children/${childId}/reports`, b)).data,
    onSuccess: (r) => { qc.invalidateQueries({ queryKey: ['reports', childId] }); window.open(r.fileUrl, '_blank') },
  })
}
