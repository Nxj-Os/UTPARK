import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { UTPARKProvider } from './context/UTPARKContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <UTPARKProvider>
      <App />
    </UTPARKProvider>
  </StrictMode>,
)
