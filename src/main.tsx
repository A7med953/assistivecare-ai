import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { env } from '@/config/env'
import { AppProvider } from '@/app/provider'
import { AppRouter } from '@/app/router'
import '@/styles/index.css'

async function enableMocks() {
  if (!env.USE_MOCKS) return
  const { worker } = await import('@/testing/mocks/browser')
  await worker.start({ onUnhandledRequest: 'bypass', serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` } })
}

enableMocks().then(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <AppProvider><AppRouter /></AppProvider>
    </StrictMode>,
  ),
)
