import { useState } from 'react'

export default function ApiKeyGate({ onSubmit }) {
  const [key, setKey] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    const trimmed = key.trim()
    if (!trimmed.startsWith('sk-ant-')) {
      setError('API key should start with sk-ant-  — check and try again.')
      return
    }
    setLoading(true)
    setError('')
    // Quick validation ping
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': trimmed, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 10, messages: [{ role: 'user', content: 'hi' }] }),
      })
      if (res.status === 401) { setError('Invalid API key. Please double-check it.'); setLoading(false); return }
      onSubmit(trimmed)
    } catch {
      setError('Could not reach Anthropic. Check your internet connection.')
    }
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
    }}>
      <div style={{
        width: '100%', maxWidth: 440,
        background: 'rgba(30,41,59,0.9)',
        border: '1px solid rgba(59,130,246,0.25)',
        borderRadius: 20, padding: 40,
        boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 60, height: 60, borderRadius: 16, margin: '0 auto 16px',
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, boxShadow: '0 0 24px rgba(59,130,246,0.4)',
          }}>🖥</div>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>IT Helpdesk AI</h1>
          <p style={{ color: '#64748b', fontSize: 14 }}>Enter your Anthropic API key to get started</p>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 8, fontWeight: 500 }}>
            Anthropic API Key
          </label>
          <input
            type="password"
            value={key}
            onChange={e => setKey(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            placeholder="sk-ant-..."
            style={{
              width: '100%', padding: '12px 14px',
              background: 'rgba(15,23,42,0.8)',
              border: `1px solid ${error ? '#ef4444' : 'rgba(255,255,255,0.1)'}`,
              borderRadius: 10, color: '#e2e8f0', fontSize: 14,
              outline: 'none', fontFamily: 'monospace',
            }}
          />
          {error && <p style={{ color: '#f87171', fontSize: 12, marginTop: 6 }}>⚠ {error}</p>}
        </div>

        <button
          onClick={handleSubmit}
          disabled={!key.trim() || loading}
          style={{
            width: '100%', padding: '13px',
            borderRadius: 10, border: 'none',
            background: key.trim() && !loading ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' : 'rgba(255,255,255,0.08)',
            color: key.trim() && !loading ? '#fff' : '#475569',
            fontSize: 15, fontWeight: 600, cursor: key.trim() && !loading ? 'pointer' : 'default',
            transition: 'all 0.2s',
            boxShadow: key.trim() && !loading ? '0 0 20px rgba(59,130,246,0.3)' : 'none',
          }}>
          {loading ? 'Validating…' : 'Launch Helpdesk →'}
        </button>

        <p style={{ textAlign: 'center', fontSize: 12, color: '#475569', marginTop: 20, lineHeight: 1.6 }}>
          Your key is stored locally in your browser only.<br />
          Get a key at{' '}
          <a href="https://console.anthropic.com" target="_blank" rel="noreferrer"
            style={{ color: '#60a5fa' }}>console.anthropic.com</a>
        </p>
      </div>
    </div>
  )
}
