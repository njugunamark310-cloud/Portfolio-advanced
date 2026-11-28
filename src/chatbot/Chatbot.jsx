import { useEffect, useRef, useState } from 'react'
import './Chatbot.css'

const SYSTEM_PROMPT = `
You are Mark Njuguna's AI portfolio guide.

VERIFIED INFORMATION:
- Mark is a developer based in Kenya.
- He enjoys automotive technology, computers, swimming and building things.
- MACHINA is an interactive automotive engineering platform exploring engines, transmissions, simulation and AI. It uses Three.js, JavaScript and Ollama. Its AI assistant is AXIOM.
- StudyFlow is a React study dashboard for organising subjects and tasks.
- Coffee R Us is a React e-commerce application with product management and an admin dashboard.
- ChipicarsKE is a Kenyan vehicle marketplace.
- The BMW project is an automotive showcase.

RULES:
- Only present verified information as fact.
- Never invent qualifications, employment history, skills or achievements.
- Distinguish between technologies used and professional expertise.
- If you do not know something, say so.
- Be friendly, concise and professional.
- Help visitors explore Mark's projects.
`

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading, isOpen])

  async function sendMessage(event) {
    event.preventDefault()

    const text = draft.trim()
    if (!text || loading) return

    const conversation = [
      ...messages,
      { role: 'user', content: text },
    ]

    setMessages(conversation)
    setDraft('')
    setLoading(true)

    try {
      const response = await fetch('/ollama/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'qwen3:1.7b',
          stream: false,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...conversation,
          ],
          options: {
            temperature: 0.4,
            num_ctx: 2048,
          },
        }),
      })

      if (!response.ok) {
        throw new Error(`Ollama returned ${response.status}`)
      }

      const data = await response.json()
      const answer = data.message?.content?.trim()

      if (!answer) throw new Error('The model returned an empty response')

      setMessages([
        ...conversation,
        { role: 'assistant', content: answer },
      ])
    } catch (error) {
      console.error('Portfolio chatbot:', error)

      setMessages([
        ...conversation,
        {
          role: 'assistant',
          content: 'I could not reach the AI model. Please check that Ollama is running and try again.',
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="ai-guide">
      {isOpen && (
        <section className="ai-panel">
          <header className="ai-header">
            <div className="ai-identity">
              <span className="ai-status" />
              <div>
                <h3>Mark's AI Guide</h3>
                <p>Portfolio assistant · Qwen3</p>
              </div>
            </div>

            <button
              className="ai-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
            >
              ×
            </button>
          </header>

          <div className="ai-messages">
            <div className="ai-message assistant">
              Hey! I'm Mark's portfolio assistant. Ask me about his projects, technologies or development journey.
            </div>

            {messages.map((message, index) => (
              <div
                className={`ai-message ${message.role}`}
                key={`${index}-${message.role}`}
              >
                {message.content}
              </div>
            ))}

            {loading && (
              <div className="ai-message assistant ai-typing">
                Thinking...
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form className="ai-input-area" onSubmit={sendMessage}>
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask me something..."
              aria-label="Message the portfolio assistant"
              disabled={loading}
            />
            <button type="submit" disabled={loading || !draft.trim()}>
              ↑
            </button>
          </form>
        </section>
      )}

      <button
        className="ai-launcher"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? 'Close AI assistant' : 'Open AI assistant'}
      >
        {isOpen ? '×' : <> <span className="ai-launcher-icon">✦</span><span>ASK MORE ABOUT MARK'S PROJECTS</span></>}
      </button>
    </div>
  )
}
