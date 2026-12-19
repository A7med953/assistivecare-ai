import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types/api'

// حالة تسجيل الدخول: التوكن + المستخدم، ومتخزنة في localStorage
interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  user: User | null
  childId: number | null // الطفل المختار حاليًا
  setSession: (s: { accessToken: string; refreshToken?: string; user: User }) => void
  setChild: (id: number) => void
  logout: () => void
}
export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null, refreshToken: null, user: null, childId: null,
      setSession: ({ accessToken, refreshToken, user }) => set({ accessToken, refreshToken: refreshToken ?? null, user }),
      setChild: (childId) => set({ childId }),
      logout: () => set({ accessToken: null, refreshToken: null, user: null, childId: null }),
    }),
    { name: 'ac-auth' },
  ),
)

// الطفل المختار (ولي الأمر عنده طفل واحد في الديمو)
export const useChildId = () => useAuth((s) => s.childId) ?? 1
