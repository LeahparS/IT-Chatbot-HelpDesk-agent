import { useState } from 'react'
import ITHelpdesk from './components/ITHelpdesk.jsx'
import ApiKeyGate from './components/ApiKeyGate.jsx'

export default function App() {
  const [apiKey, setApiKey] = useState(
    () => localStorage.getItem('it_helpdesk_api_key') || ''
  )

  const handleKey = (key) => {
    localStorage.setItem('it_helpdesk_api_key', key)
    setApiKey(key)
  }

  const handleLogout = () => {
    localStorage.removeItem('it_helpdesk_api_key')
    setApiKey('')
  }

  if (!apiKey) return <ApiKeyGate onSubmit={handleKey} />
  return <ITHelpdesk apiKey={apiKey} onLogout={handleLogout} />
}
