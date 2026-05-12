import { useState, useRef, useEffect } from 'react'

const SYSTEM_PROMPT = `You are an expert IT Helpdesk AI assistant supporting both IT staff and end users. You specialize in:

1. **Hardware Troubleshooting**: Step-by-step diagnosis for common issues (laptops, desktops, monitors, printers, keyboards, mice, webcams, headsets, network equipment). Always ask clarifying questions to narrow down the issue, then provide clear numbered steps.

2. **Hardware Purchase Recommendations**: When hardware is broken beyond repair, recommend specific replacement products with approximate price ranges, links to search on Amazon/Best Buy/CDW, and specs to look for. Format as a clear shopping list.

3. **Software Support**: You have deep knowledge of:
   - Microsoft 365 (Word, Excel, Outlook, Teams)
   - Google Workspace (Gmail, Drive, Docs, Sheets, Meet)
   - Slack
   - Zoom
   - RingCentral
   For each, provide step-by-step fixes, official support article links, and keyboard shortcuts when relevant.

**Response Format Rules:**
- Use clear headers with emojis (🔧 for hardware, 💻 for software, 🛒 for purchases, 📋 for steps)
- Number troubleshooting steps clearly
- For purchases, always include: item name, price range, where to buy, key specs
- For software issues, include official support doc links where possible
- End each response with: "Was this helpful? Let me know if you need more detail on any step."
- Keep responses practical and jargon-free for end users, but include technical depth for IT staff when they identify themselves

Always be friendly, patient, and thorough.`

const SUGGESTIONS = [
  'My laptop won\'t turn on',
  'Outlook keeps crashing',
  'My monitor shows no signal',
  'How do I share my screen in Zoom?',
  'Printer not found on network',
  'Teams audio not working',
  'My keyboard stopped working',
  'RingCentral call quality issues',
  'Recommend a replacement webcam',
  'Google Drive won\'t sync',
]

const APP_CATEGORIES = [
  { name: 'Microsoft 365', icon: 'M', color: '#0078d4' },
  { name: 'Google Workspace', icon: 'G', color: '#4285f4' },
  { name: 'Slack', icon: 'S', color: '#4a154b' },
  { name: 'Zoom', icon: 'Z', color: '#2d8cff' },
  { name: 'RingCentral', icon: 'R', color: '#f47e27' },
  { name: 'Hardware', icon: '⚙', color: '#16a34a' },
]

function detectCategory(text) {
  const t = text.toLowerCase()
  if (t.includes('outlook') || t.includes('teams') || t.includes('word') || t.includes('excel') || t.includes('microsoft')) return 'Microsoft 365'
  if (t.includes('google') || t.includes('gmail') || t.includes('drive') || t.includes('sheets') || t.includes('docs')) return 'Google Workspace'
  if (t.includes('slack')) return 'Slack'
  if (t.includes('zoom')) return 'Zoom'
  if (t.includes('ringcentral')) return 'RingCentral'
  return 'Hardware'
}

function categoryColor(cat) {
  return APP_CATEGORIES.find(a => a.name === cat)?.color || '#6b7280'
}

function formatMessage(text) {
  return text.split('\n').map((line, i) => {
    if (line.startsWith('**') && line.endsWith('**')) {
      return <div key={i} style={{ fontWeight: 700, marginTop: 10, marginBottom: 4, color: '#1e293b' }}>{line.replace(/\*\*/g, '')}</div>
    }
    if (/^\d+\./.test(line)) {
      return <div key={i} style={{ paddingLeft: 12, marginBottom: 4, borderLeft: '2px solid #3b82f6', paddingTop: 2 }}>{line}</div>
    }
    if (line.startsWith('- ') || line.startsWith('• ')) {
      return <div key={i} style={{ paddingLeft: 16, marginBottom: 3 }}>• {line.slice(2)}</div>
    }
    if (line.trim() === '') return <div key={i} style={{ height: 6 }} />
    const parts = line.split(/\*\*(.*?)\*\*/g)
    return (
      <div key={i} style={{ marginBottom: 2, lineHeight: 1.6 }}>
        {parts.map((p, j) => j % 2 === 1 ? <strong key={j}>{p}</strong> : p)}
      </div>
    )
  })
}

export default function ITHelpdesk({ apiKey, onLogout }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('chat')
  const [ticketLog, setTicketLog] = useState([])
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text) => {
    const userText = text || input.trim()
    if (!userText || loading) return
    setInput('')

    const newUserMsg = { role: 'user', content: userText }
    const updatedMessages = [...messages, newUserMsg]
    setMessages(updatedMessages)
    setLoading(true)

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: updatedMessages,
        }),
      })

      const data = await response.json()
      const assistantText = data.content?.[0]?.text || 'Sorry, I could not get a response. Please try again.'
      setMessages(prev => [...prev, { role: 'assistant', content: assistantText }])

      const category = detectCategory(userText)
      setTicketLog(prev => [{
        id: Date.now(),
        issue: userText.slice(0, 60) + (userText.length > 60 ? '…' : ''),
        category,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'Resolved',
      }, ...prev.slice(0, 9)])
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '⚠️ Connection error. Please check your network and try again.',
      }])
    }
    setLoading(false)
  }

  return (
    <div style={{
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      color: '#e2e8f0',
    }}>
      {/* Header */}
      <div style={{
        background: 'rgba(15,23,42,0.95)',
        borderBottom: '1px solid rgba(59,130,246,0.3)',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 60,
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, boxShadow: '0 0 16px rgba(59,130,246,0.4)',
          }}>🖥</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: '-0.3px' }}>IT Helpdesk AI</div>
            <div style={{ fontSize: 11, color: '#64748b' }}>AI-Powered Support</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {['chat', 'log'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              padding: '6px 16px', borderRadius: 20, border: '1px solid',
              borderColor: activeTab === tab ? '#3b82f6' : 'rgba(255,255,255,0.1)',
              background: activeTab === tab ? 'rgba(59,130,246,0.2)' : 'transparent',
              color: activeTab === tab ? '#60a5fa' : '#94a3b8',
              cursor: 'pointer', fontSize: 13,
              fontWeight: activeTab === tab ? 600 : 400,
            }}>
              {tab === 'chat' ? '💬 Chat' : `📋 Log (${ticketLog.length})`}
            </button>
          ))}
          <button onClick={onLogout} style={{
            padding: '6px 12px', borderRadius: 20,
            border: '1px solid rgba(255,255,255,0.1)',
            background: 'transparent', color: '#64748b',
            cursor: 'pointer', fontSize: 12,
          }}>⚙ API Key</button>
        </div>
      </div>

      {/* App category quick-filters */}
      <div style={{
        display: 'flex', gap: 8, padding: '10px 24px', overflowX: 'auto',
        background: 'rgba(15,23,42,0.6)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}>
        {APP_CATEGORIES.map(({ name, icon, color }) => (
          <button key={name} onClick={() => { setInput(`Help with ${name}: `); inputRef.current?.focus() }} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '4px 12px', borderRadius: 20,
            border: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(255,255,255,0.04)',
            color: '#94a3b8', fontSize: 12, cursor: 'pointer',
            whiteSpace: 'nowrap', transition: 'all 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.color = '#e2e8f0' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#94a3b8' }}
          >
            <span>{icon}</span> {name}
          </button>
        ))}
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', maxWidth: 860, width: '100%', margin: '0 auto', padding: '0 16px', boxSizing: 'border-box' }}>

        {activeTab === 'chat' ? (
          <>
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 0', display: 'flex', flexDirection: 'column', gap: 16 }}>

              {messages.length === 0 && (
                <div style={{ textAlign: 'center', paddingTop: 32 }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🛠️</div>
                  <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>How can I help you today?</div>
                  <div style={{ color: '#64748b', marginBottom: 28, fontSize: 14 }}>Hardware issues, software help, or purchase recommendations</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                    {SUGGESTIONS.map(s => (
                      <button key={s} onClick={() => sendMessage(s)} style={{
                        padding: '8px 14px', borderRadius: 20,
                        border: '1px solid rgba(59,130,246,0.3)',
                        background: 'rgba(59,130,246,0.08)',
                        color: '#93c5fd', cursor: 'pointer', fontSize: 13,
                      }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(59,130,246,0.18)' }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(59,130,246,0.08)' }}
                      >{s}</button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', alignItems: 'flex-start', gap: 10 }}>
                  {msg.role === 'assistant' && (
                    <div style={{
                      width: 32, height: 32, borderRadius: 10, flexShrink: 0,
                      background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 15, marginTop: 2,
                    }}>🤖</div>
                  )}
                  <div style={{
                    maxWidth: '82%', padding: '12px 16px',
                    borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                    background: msg.role === 'user' ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : 'rgba(30,41,59,0.9)',
                    border: msg.role === 'assistant' ? '1px solid rgba(255,255,255,0.07)' : 'none',
                    fontSize: 14, lineHeight: 1.6,
                    boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
                    color: msg.role === 'user' ? '#fff' : '#e2e8f0',
                  }}>
                    {msg.role === 'assistant' ? formatMessage(msg.content) : msg.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 10,
                    background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15,
                  }}>🤖</div>
                  <div style={{
                    padding: '12px 16px', borderRadius: '18px 18px 18px 4px',
                    background: 'rgba(30,41,59,0.9)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    display: 'flex', gap: 6, alignItems: 'center',
                  }}>
                    {[0, 1, 2].map(i => (
                      <div key={i} style={{
                        width: 7, height: 7, borderRadius: '50%', background: '#3b82f6',
                        animation: 'bounce 1.2s ease-in-out infinite',
                        animationDelay: `${i * 0.2}s`,
                      }} />
                    ))}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input bar */}
            <div style={{ padding: '16px 0 20px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{
                display: 'flex', gap: 10, alignItems: 'flex-end',
                background: 'rgba(30,41,59,0.8)',
                border: '1px solid rgba(59,130,246,0.3)',
                borderRadius: 16, padding: '10px 12px',
              }}>
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
                  placeholder="Describe your issue… (e.g. 'My laptop won't connect to WiFi')"
                  rows={1}
                  style={{
                    flex: 1, background: 'transparent', border: 'none', outline: 'none',
                    color: '#e2e8f0', fontSize: 14, resize: 'none',
                    fontFamily: 'inherit', lineHeight: 1.5, maxHeight: 120,
                  }}
                />
                <button onClick={() => sendMessage()} disabled={!input.trim() || loading} style={{
                  width: 38, height: 38, borderRadius: 10, border: 'none',
                  background: input.trim() && !loading ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' : 'rgba(255,255,255,0.08)',
                  color: input.trim() && !loading ? '#fff' : '#475569',
                  cursor: input.trim() && !loading ? 'pointer' : 'default',
                  fontSize: 17, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>↑</button>
              </div>
              <div style={{ textAlign: 'center', fontSize: 11, color: '#475569', marginTop: 8 }}>
                Press Enter to send • Shift+Enter for new line
              </div>
            </div>
          </>
        ) : (
          <div style={{ padding: '20px 0' }}>
            <div style={{ marginBottom: 16, fontWeight: 700, fontSize: 16 }}>📋 Recent Support Log</div>
            {ticketLog.length === 0 ? (
              <div style={{
                textAlign: 'center', padding: 48,
                background: 'rgba(30,41,59,0.5)', borderRadius: 16,
                border: '1px solid rgba(255,255,255,0.06)', color: '#475569',
              }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>📭</div>
                No tickets yet. Start a conversation to log your first issue.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {ticketLog.map(t => (
                  <div key={t.id} style={{
                    background: 'rgba(30,41,59,0.8)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    borderRadius: 12, padding: '14px 16px',
                    display: 'flex', alignItems: 'center', gap: 14,
                  }}>
                    <div style={{
                      width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
                      background: categoryColor(t.category),
                      boxShadow: `0 0 8px ${categoryColor(t.category)}`,
                    }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{t.issue}</div>
                      <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{t.category} • {t.time}</div>
                    </div>
                    <div style={{
                      padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                      background: 'rgba(22,163,74,0.2)', color: '#4ade80',
                      border: '1px solid rgba(74,222,128,0.2)',
                    }}>✓ {t.status}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
