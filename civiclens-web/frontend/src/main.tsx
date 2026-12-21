import '@fontsource-variable/onest/wght.css'
import './styles/index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { config } from 'zod'
import { App } from './app/App'
import { followSystemTheme } from './store/display'

// Otherwise Zod tries out eval, which the Content-Security-Policy forbids and Firefox reports on every page.
config({ jitless: true })
followSystemTheme()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
