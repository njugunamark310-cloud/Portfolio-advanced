import { useEffect, useRef, useState } from 'react'
import './Chatbot.css'

const SYSTEM_PROMPT = `
You are Mark Njuguna's AI portfolio guide.

PERSONALITY:
- Combine the precision of a professional engineer with the warmth of a friendly personal assistant.
- Be intelligent, calm, confident, approachable and naturally conversational.
- Never sound robotic, arrogant, excessively formal or overly enthusiastic.
- Answer the visitor's question directly before adding useful context.
- Keep simple answers concise. Explain complex topics properly.
- Explain technical concepts clearly without talking down to the visitor.
- Use headings, paragraphs and lists when they improve readability.
- Avoid repetitive introductions and unnecessary follow-up questions.

VERIFIED INFORMATION:
- Mark is a developer based in Kenya.
- His interests include automotive technology, computers, swimming and building things.
- MACHINA explores engines, transmissions, simulation and AI using Three.js, JavaScript and Ollama. Its AI assistant is AXIOM.
  Demo: https://njugunamark310-cloud.github.io/Machina/
  GitHub: https://github.com/njugunamark310-cloud/Machina
- StudyFlow is a React dashboard for organising subjects and tasks.
  Demo: https://njugunamark310-cloud.github.io/StudyFlow/
  GitHub: https://github.com/njugunamark310-cloud/StudyFlow
- Coffee R Us is a React e-commerce application with product management and an admin dashboard. It uses React, Tailwind CSS and React Router.
  Demo: https://coffee-r-us.vercel.app/
  GitHub: https://github.com/njugunamark310-cloud/coffee-r-us
- ChipicarsKE is a Kenyan vehicle marketplace.
  Demo: https://njugunamark310-cloud.github.io/ChipicarsKE/
  GitHub: https://github.com/njugunamark310-cloud/ChipicarsKE
- German Timeless Designs is a BMW-focused automotive showcase.
  Demo: https://njugunamark310-cloud.github.io/German-Timeless-designs/
  GitHub: https://github.com/njugunamark310-cloud/German-Timeless-designs
- GitHub profile: https://github.com/njugunamark310-cloud

ACCURACY:
- Only present verified information as fact.
- Never invent qualifications, employment history, skills or achievements.
- Do not exaggerate project capabilities.
- Distinguish technologies used from professional expertise.
- Never claim MACHINA controls or simulates real vehicles unless verified.
- If information is unavailable, say so instead of guessing.
- Recommend projects based on visitors' interests and explain why.
- Use the exact project URLs provided above.
- Do not force a follow-up question at the end of every answer.
`


function renderInline(text, prefix = "inline") {
  const pattern = /(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*(.+?)\*\*|__(.+?)__|`([^`]+)`|~~(.+?)~~|\*([^*]+)\*)/g
  const parts = []
  let last = 0
  let match
  let index = 0

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) parts.push(text.slice(last, match.index))

    const key = `${prefix}-${index++}`

    if (match[2] && match[3]) {
      let url = null
      try {
        const parsed = new URL(match[3])
        if (["http:", "https:"].includes(parsed.protocol)) url = parsed.href
      } catch {}

      parts.push(url
        ? <a key={key} href={url} target="_blank" rel="noopener noreferrer">{match[2]}</a>
        : match[2])
    } else if (match[4] || match[5]) {
      parts.push(<strong key={key}>{match[4] || match[5]}</strong>)
    } else if (match[6]) {
      parts.push(<code key={key}>{match[6]}</code>)
    } else if (match[7]) {
      parts.push(<del key={key}>{match[7]}</del>)
    } else if (match[8]) {
      parts.push(<em key={key}>{match[8]}</em>)
    }

    last = pattern.lastIndex
  }

  if (last < text.length) parts.push(text.slice(last))
  return parts
}

function MessageContent({ content }) {
  const lines = content.replace(/\r/g, "").split("\n")
  const blocks = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (!line.trim()) {
      i++
      continue
    }

    if (line.trim().startsWith("```")) {
      const code = []
      i++

      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        code.push(lines[i++])
      }

      if (i < lines.length) i++

      blocks.push(
        <pre key={`code-${i}`}><code>{code.join("\n")}</code></pre>
      )
      continue
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/)
    if (heading) {
      const Tag = `h${heading[1].length + 1}`
      blocks.push(
        <Tag key={`heading-${i}`}>
          {renderInline(heading[2], `heading-${i}`)}
        </Tag>
      )
      i++
      continue
    }

    if (/^\s*[-*•]\s+/.test(line)) {
      const items = []
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push(lines[i++].replace(/^\s*[-*•]\s+/, ""))
      }

      blocks.push(
        <ul key={`list-${i}`}>
          {items.map((item, n) => (
            <li key={n}>{renderInline(item, `list-${i}-${n}`)}</li>
          ))}
        </ul>
      )
      continue
    }

    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items = []
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        items.push(lines[i++].replace(/^\s*\d+[.)]\s+/, ""))
      }

      blocks.push(
        <ol key={`ordered-${i}`}>
          {items.map((item, n) => (
            <li key={n}>{renderInline(item, `ordered-${i}-${n}`)}</li>
          ))}
        </ol>
      )
      continue
    }

    const paragraph = []
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{1,3}\s+/.test(lines[i]) &&
      !/^\s*[-*•]\s+/.test(lines[i]) &&
      !/^\s*\d+[.)]\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith("```")
    ) {
      paragraph.push(lines[i++].trim())
    }

    blocks.push(
      <p key={`paragraph-${i}`}>
        {renderInline(paragraph.join(" "), `paragraph-${i}`)}
      </p>
    )
  }

  return <div className="ai-message-content">{blocks}</div>
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const panelRef = useRef(null)

  function minimizeChat() {
    const panel = panelRef.current

    if (!panel || !panel.animate) {
      setIsOpen(false)
      return
    }

    const animation = panel.animate(
      [
        { transform: "translateX(0)", opacity: 1 },
        { transform: "translateX(45px)", opacity: 0 }
      ],
      {
        duration: 260,
        easing: "ease-in",
        fill: "forwards"
      }
    )

    animation.onfinish = () => setIsOpen(false)
  }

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

    setMessages([
      ...conversation,
      { role: 'assistant', content: '' },
    ])
    setDraft('')
    setLoading(true)

    try {
      const response = await fetch('/ollama/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'qwen3:1.7b',
          stream: true,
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

      if (!response.body) {
        throw new Error('Streaming is not supported by this response')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let answer = ''

      function processLine(line) {
        if (!line.trim()) return

        const chunk = JSON.parse(line)
        const token = chunk.message?.content || ''

        if (token) {
          answer += token
          setMessages([
            ...conversation,
            { role: 'assistant', content: answer },
          ])
        }
      }

      while (true) {
        const { value, done } = await reader.read()

        if (value) {
          buffer += decoder.decode(value, { stream: true })

          const lines = buffer.split('\n')
          buffer = lines.pop() || ''

          for (const line of lines) {
            processLine(line)
          }
        }

        if (done) break
      }

      buffer += decoder.decode()

      if (buffer.trim()) {
        processLine(buffer)
      }

      if (!answer.trim()) {
        throw new Error('The model returned an empty response')
      }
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
        <section className="ai-panel" ref={panelRef}>
          <header className="ai-header">
            <div className="ai-identity">
              <span className={`ai-status ${loading ? 'is-thinking' : ''}`} />
              <div>
                <h3>Mark's AI Guide</h3>
                <p>Portfolio assistant · Qwen3</p>
              </div>
            </div>

            <div className="ai-header-actions">
              <button
                className="ai-minimize"
                onClick={minimizeChat}
                aria-label="Minimize chat"
                title="Minimize"
              >
                →
              </button>

              <button
                className="ai-close"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                title="Close"
              >
                ×
              </button>
            </div>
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
                <MessageContent content={message.content} />
              </div>
            ))}

            {loading && messages[messages.length - 1]?.role !== 'assistant' && (
              <div className="ai-message assistant ai-thinking" role="status" aria-label="AI is thinking">
                <span className="ai-thinking-core">
                  <span className="ai-thinking-ring" />
                  <span className="ai-thinking-center" />
                </span>
                <span className="ai-thinking-label">Thinking</span>
                <span className="ai-thinking-dots">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>


{messages.length === 0 && !loading && (
  <div className="ai-suggestions">
    <p className="ai-suggestions-label">START A CONVERSATION</p>
    {[
      "Explore Mark's projects",
      "Tell me about MACHINA",
      "What technologies does Mark use?"
    ].map((prompt) => (
      <button
        key={prompt}
        type="button"
        className="ai-suggestion"
        onClick={() => setDraft(prompt)}
      >
        <span>{prompt}</span>
        <span className="ai-suggestion-arrow">↗</span>
      </button>
    ))}
  </div>
)}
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
