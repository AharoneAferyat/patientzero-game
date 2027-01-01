import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'
import './lab.css'

// Onglet : juste « Patient Zero » pour les joueurs (Google garde le titre complet de la page)
try { if (!/bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent)) document.title = 'Patient Zero' } catch { /* rien */ }
// Les pages de partie, d'écran public et d'admin ne doivent pas apparaître dans Google
{
  const q = new URLSearchParams(window.location.search)
  if (q.has('admin') || q.has('g') || q.has('ecran') || q.has('tuto')) {
    const m = document.querySelector('meta[name="robots"]')
    if (m) m.setAttribute('content', 'noindex, nofollow')
    document.getElementById('seo-about')?.remove() // pas de bloc « À propos » dans une partie
  }
}
createRoot(document.getElementById('root')).render(<App />)
