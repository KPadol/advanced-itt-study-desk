import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import { App } from './app/App'
import { ProgressProvider } from './app/progress'
import { AuthProvider } from './app/auth'
import './styles/globals.css'

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <HashRouter><AuthProvider><ProgressProvider><App /></ProgressProvider></AuthProvider></HashRouter>
  </MotionConfig>,
)
