import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { Appointment, ClinicalNote, LabResult, MedicalAlert, Patient, PatientTrends, Prescription } from '@/types/api'

const get = async <T,>(url: string, params?: object) => (await api.get<T>(url, { params })).data

// كل endpoints الطبيب تحت /api/doctor (الـ backend يفلتر بمرضى الطبيب الحالي من الـ JWT)
export const usePatients = () => useQuery({ queryKey: ['doctor', 'patients'], queryFn: () => get<Patient[]>('/doctor/patients') })
export const usePatient = (id: number) => useQuery({ queryKey: ['doctor', 'patients', id], queryFn: () => get<Patient>(`/doctor/patients/${id}`) })
export const usePatientTrends = (id: number) => useQuery({ queryKey: ['doctor', 'patients', id, 'trends'], queryFn: () => get<PatientTrends>(`/doctor/patients/${id}/trends`) })
export const useAppointments = () => useQuery({ queryKey: ['doctor', 'appointments'], queryFn: () => get<Appointment[]>('/doctor/appointments') })
export const useMedicalAlerts = () => useQuery({ queryKey: ['doctor', 'alerts'], queryFn: () => get<MedicalAlert[]>('/doctor/alerts') })
export const usePrescriptions = (patientId?: number) => useQuery({ queryKey: ['doctor', 'rx', patientId ?? 'all'], queryFn: () => get<Prescription[]>('/doctor/prescriptions', patientId ? { patientId } : undefined) })
export const useLabs = (patientId?: number) => useQuery({ queryKey: ['doctor', 'labs', patientId ?? 'all'], queryFn: () => get<LabResult[]>('/doctor/labs', patientId ? { patientId } : undefined) })
export const useNotes = (patientId: number) => useQuery({ queryKey: ['doctor', 'notes', patientId], queryFn: () => get<ClinicalNote[]>(`/doctor/patients/${patientId}/notes`) })

function useDoctorMutation<V>(fn: (v: V) => Promise<unknown>, key: string[]) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: key }) })
}
// PATCH /api/doctor/alerts/{id}/review
export const useReviewAlert = () => useDoctorMutation((id: number) => api.patch(`/doctor/alerts/${id}/review`), ['doctor', 'alerts'])
// PATCH /api/doctor/appointments/{id}/check-in
export const useCheckIn = () => useDoctorMutation((id: number) => api.patch(`/doctor/appointments/${id}/check-in`), ['doctor', 'appointments'])
// POST /api/doctor/patients/{id}/notes  body: { content }
export const useAddNote = (patientId: number) => useDoctorMutation((content: string) => api.post(`/doctor/patients/${patientId}/notes`, { content }), ['doctor', 'notes'])
