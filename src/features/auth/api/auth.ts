import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'
import { api } from '@/lib/api-client'
import { useAuth } from '@/lib/auth-store'
import type { AuthResponse } from '@/types/api'

// رسائل التحقق بتيجي من القاموس عشان تتغير مع اللغة
export const makeLoginSchema = (t: { badEmail: string; shortPass: string }) => z.object({
  email: z.string().email(t.badEmail),
  password: z.string().min(6, t.shortPass),
})
export type LoginInput = z.infer<ReturnType<typeof makeLoginSchema>>

// POST /api/auth/login → AuthResponse
export function useLogin() {
  const setSession = useAuth((s) => s.setSession)
  return useMutation({
    mutationFn: async (input: LoginInput) => (await api.post<AuthResponse>('/auth/login', input)).data,
    onSuccess: (data) => setSession(data),
  })
}
