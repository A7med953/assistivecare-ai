import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { Child, EmergencyContact, HealthActivity } from '@/types/api'

export const childKeys = { all: ['children'] as const, one: (id: number) => ['children', id] as const }

// GET /api/children → أطفال المستخدم الحالي (حسب ChildCaregiverAssignment)
export const useMyChildren = () =>
  useQuery({ queryKey: childKeys.all, queryFn: async () => (await api.get<Child[]>('/children')).data })

export const useChild = (id: number) =>
  useQuery({ queryKey: childKeys.one(id), queryFn: async () => (await api.get<Child>(`/children/${id}`)).data, enabled: !!id })

export const useEmergencyContacts = (childId: number) =>
  useQuery({ queryKey: ['children', childId, 'contacts'], queryFn: async () => (await api.get<EmergencyContact[]>(`/children/${childId}/emergency-contacts`)).data, enabled: !!childId })

// GET /api/children/{id}/health-activities → زيارات وتطعيمات وجلسات
export const useHealthActivities = (childId: number) =>
  useQuery({ queryKey: ['children', childId, 'activities'], queryFn: async () => (await api.get<HealthActivity[]>(`/children/${childId}/health-activities`)).data })
