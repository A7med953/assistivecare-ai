import { useEffect, type ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/query-client'
import { applyDir, useLang } from '@/lib/i18n'
import { api } from '@/lib/api-client'
import { useAuth } from '@/lib/auth-store'
import type { User } from '@/types/api'
import { ErrorBoundary } from '@/components/errors/error-boundary'

// لما اللغة تتغير: نقلب اتجاه الصفحة ونطلب البيانات تاني باللغة الجديدة (Accept-Language)
function LangSync() {
  const lang = useLang((s) => s.lang)
  useEffect(() => {
    applyDir(lang)
    queryClient.invalidateQueries()
    // اسم المستخدم كمان جاي من الـ API، فنجيبه باللغة الجديدة
    if (useAuth.getState().accessToken) api.get<User>('/users/me').then((r) => useAuth.setState({ user: r.data })).catch(() => {})
  }, [lang])
  return null
}

export function AppProvider({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}><LangSync />{children}</QueryClientProvider>
    </ErrorBoundary>
  )
}
