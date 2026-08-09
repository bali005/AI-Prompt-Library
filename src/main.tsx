import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider } from './context/ToastContext'
import { PromptProvider } from './context/PromptContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <PromptProvider>
          <App />
        </PromptProvider>
      </ToastProvider>
    </ThemeProvider>
  </React.StrictMode>,
)
