import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { env } from '@/config/env'
import { useAuth } from './auth-store'
import { useLang, getT } from './i18n'
import type { AuthResponse, ProblemDetails } from '@/types/api'

// عميل HTTP واحد لكل الـ API، مظبوط على ASP.NET Core:
// JWT Bearer في الـ header، وتجديد التوكن عند 401، وتحويل ProblemDetails لرسالة واضحة.
export const api = axios.create({ baseURL: env.API_URL, headers: { 'Content-Type': 'application/json' } })

api.interceptors.request.use((config) => {
  const token = useAuth.getState().accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  // الـ .NET يرجّع النصوص باللغة دي (RequestLocalization)
  config.headers['Accept-Language'] = useLang.getState().lang
  return config
})

let refreshing: Promise<string | null> | null = null
async function refreshToken(): Promise<string | null> {
  const { refreshToken, user, setSession, logout } = useAuth.getState()
  if (!refreshToken || !user) { logout(); return null }
  try {
    const { data } = await axios.post<AuthResponse>(`${env.API_URL}/auth/refresh`, { refreshToken })
    setSession(data)
    return data.accessToken
  } catch {
    logout()
    return null
  }
}

export class ApiError extends Error {
  status: number
  fieldErrors?: Record<string, string[]>
  constructor(status: number, message: string, fieldErrors?: Record<string, string[]>) {
    super(message); this.status = status; this.fieldErrors = fieldErrors
  }
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError<ProblemDetails>) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean }
    if (error.response?.status === 401 && original && !original._retry && !original.url?.includes('/auth/')) {
      original._retry = true
      refreshing ??= refreshToken().finally(() => { refreshing = null })
      const token = await refreshing
      if (token) { original.headers.Authorization = `Bearer ${token}`; return api(original) }
    }
    const pd = error.response?.data
    const msg = pd?.detail || pd?.title || (error.response ? `${getT().common.error} ${error.response.status}` : getT().common.serverDown)
    return Promise.reject(new ApiError(error.response?.status ?? 0, msg, pd?.errors))
  },
)
