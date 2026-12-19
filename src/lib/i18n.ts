import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ar } from '@/locales/ar'
import { en } from '@/locales/en'

// اللغة الحالية (عربي / إنجليزي) — بتتحفظ في localStorage
export type Lang = 'ar' | 'en'
// نص جاي من الـ API بلغتين (الـ backend يقدر يرجّع اللغة المطلوبة حسب Accept-Language)
export type Localized = { ar: string; en: string }

interface LangState { lang: Lang; setLang: (l: Lang) => void; toggle: () => void }
export const useLang = create<LangState>()(
  persist(
    (set, get) => ({
      lang: 'ar',
      setLang: (lang) => set({ lang }),
      toggle: () => set({ lang: get().lang === 'ar' ? 'en' : 'ar' }),
    }),
    { name: 'ac-lang' },
  ),
)

const dict = { ar, en }
// استخدام: const t = useT();  t.nav.dashboard
export const useT = () => dict[useLang((s) => s.lang)]
export const getT = () => dict[useLang.getState().lang]

// تطبيق الاتجاه على الصفحة كلها
export function applyDir(lang: Lang) {
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
}

// تنسيق الأرقام والتواريخ حسب اللغة (أرقام إنجليزية 123 في الاتنين عشان متتلخبطش مع القراءات)
export const locale = (lang: Lang) => (lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US')
export const fmtNum = (n: number, lang: Lang) => n.toLocaleString(locale(lang))
export const fmtTime = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleTimeString(locale(lang), { hour: 'numeric', minute: '2-digit' })
export const fmtDate = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleDateString(locale(lang), { day: 'numeric', month: 'short', year: 'numeric' })
export function timeAgo(iso: string, lang: Lang) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  const rtf = new Intl.RelativeTimeFormat(lang === 'ar' ? 'ar-u-nu-latn' : 'en', { numeric: 'auto' })
  if (Math.abs(min) < 60) return rtf.format(-min, 'minute')
  if (Math.abs(min) < 1440) return rtf.format(-Math.round(min / 60), 'hour')
  return rtf.format(-Math.round(min / 1440), 'day')
}
