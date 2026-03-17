import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/index.css'
import './i18n'

// Note: Axios interceptors (Firebase ID token injection) are now handled
// in src/lib/axios.ts. Import that module when making API calls instead
// of using the global axios instance.

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
