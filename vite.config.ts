import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

// الـ proxy بيحوّل /api و /hubs لسيرفر .NET وقت التطوير (من غير مشاكل CORS)
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_DOTNET_URL || 'https://localhost:7001'
  return {
    plugins: [react(), tailwindcss()],
    // مسارات نسبية عشان الموقع يشتغل على GitHub Pages تحت /repo-name/
    base: './',
    resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
    server: {
      port: 5173,
      proxy: {
        '/api': { target, changeOrigin: true, secure: false },
        '/hubs': { target, changeOrigin: true, secure: false, ws: true },
      },
    },
  }
})
