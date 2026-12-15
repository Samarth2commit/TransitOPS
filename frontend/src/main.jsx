import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { installStackTables } from './services/stackTables'

installStackTables()

const Root = import.meta.env.DEV && window.location.pathname === '/review'
  ? lazy(() => import('./review/PhaseOne'))
  : App

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Suspense fallback={<p className="p-8">Opening TransitOPS…</p>}><Root /></Suspense>
  </StrictMode>,
)


if (import.meta.env.PROD && ['review','cloudflare'].includes(import.meta.env.MODE) && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/offline.js').catch(()=>console.warn('Offline cache unavailable.'));
}
