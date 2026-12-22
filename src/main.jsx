import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'
// Les pages de partie, d'écran public et d'admin ne doivent pas apparaître dans Google
{
  const q = new URLSearchParams(window.location.search)
  if (q.has('admin') || q.has('g') || q.has('ecran')) {
    const m = document.querySelector('meta[name="robots"]')
    if (m) m.setAttribute('content', 'noindex, nofollow')
  }
}
createRoot(document.getElementById('root')).render(<App />)
