import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AchievementProvider } from './achievements/index.jsx'
import { LanguageProvider } from './i18n/index.jsx'
import './style.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <AchievementProvider>
          <App />
        </AchievementProvider>
      </LanguageProvider>
    </BrowserRouter>
  </React.StrictMode>
)
