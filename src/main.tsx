import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { ErrorScreen } from './components/ErrorScreen.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorScreen>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorScreen>
  </StrictMode>,
)
