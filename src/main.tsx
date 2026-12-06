import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import '@fontsource-variable/newsreader'
import '@fontsource-variable/newsreader/wght-italic.css'
import '@fontsource-variable/ibm-plex-sans'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import '@fontsource/ibm-plex-mono/600.css'
import { App } from './app/App'
import { AuthProvider } from './app/auth'
import './styles/globals.css'

try {
  localStorage.removeItem('advanced-itt-study-desk-v1')
} catch {
  // Browsers can deny access to storage.
}

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <HashRouter><AuthProvider><App /></AuthProvider></HashRouter>
  </MotionConfig>,
)
