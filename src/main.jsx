import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { ThemeProvider } from './contexts/ThemeContext.jsx'
import { LanguageProvider } from './contexts/LanguageContext.jsx'
import { ErrorBoundary } from './components/common/ErrorBoundary.jsx'
import { Analytics } from '@vercel/analytics/react'
import './styles/index.css'
import './styles/theme.css'
import { enableMotionClass } from './utils/motionEnv'
import { installOpenOriginTracker } from './utils/openOrigin'

enableMotionClass()
installOpenOriginTracker()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <ThemeProvider>
          <LanguageProvider>
            <App />
            <Analytics />
          </LanguageProvider>
        </ThemeProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>,
)