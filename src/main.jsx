import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AdminEntry from './components/AdminEntry.jsx'

const isAdmin = /^\/admin(?:\/dashboard)?\/?$/.test(window.location.pathname)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isAdmin ? <AdminEntry /> : <App />}
  </StrictMode>,
)
