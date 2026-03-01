'use client'

import { useEffect, useRef, useState } from 'react'
import { CriteriaState, Application, Message } from '@/types'
import { updateCriterion } from '@/lib/storage'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Send, Loader2 } from 'lucide-react'
import { useChat } from '@ai-sdk/react'
import { UIMessage, DefaultChatTransport } from 'ai'
import ReactMarkdown from 'react-markdown'

interface Props {
  criterion: CriteriaState
  application: Application
  pendingMessage?: string
}

function buildContext(app: Application, criterion: CriteriaState): string {
  const bg = app.caseBackground
  const bio = app.biographical
  const docs = criterion.documents
    .map((d) => `- ${d.name}${d.summary ? ': ' + d.summary : ''}`)
    .join('\n')
  return `Name: ${bg.firstName} ${bg.lastName}
Position: ${bg.position} at ${bg.company}
Country of Birth: ${bio.countryOfBirth}
Current Visa: ${bio.currentVisa}
Documents for this criterion:
${docs || 'None yet'}`
}

function buildUploadedDocs(criterion: CriteriaState): string {
  if (criterion.documents.length === 0) return 'No documents uploaded yet.'
  return criterion.documents
    .map((d) => `- ${d.name}${d.summary ? ': ' + d.summary : ''}`)
    .join('\n')
}

function getMessageText(message: UIMessage): string {
  return message.parts
    .filter((p) => p.type === 'text')
    .map((p) => (p as { type: 'text'; text: string }).text)
    .join('')
}

export function CriteriaChat({ criterion, application, pendingMessage }: Props) {
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [chatInput, setChatInput] = useState('')
  const applicantContext = buildContext(application, criterion)
  const uploadedDocs = buildUploadedDocs(criterion)

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: `/api/chat?criterion=${encodeURIComponent(criterion.name)}`,
      body: {
        strategySheet: criterion.strategySheet,
        uploadedDocs,
        applicantContext,
        beneficiaryBackground: application.beneficiaryBackground || '',
      },
    }),
    messages: criterion.chatHistory.map((m) => ({
      id: m.id,
      role: m.role as 'user' | 'assistant',
      parts: [{ type: 'text' as const, text: m.content }],
    })),
  })

  // Save messages to storage when streaming completes
  useEffect(() => {
    if (status !== 'ready' || messages.length === 0) return
    const toStore: Message[] = messages.map((m) => ({
      id: m.id,
      role: m.role as 'user' | 'assistant',
      content: getMessageText(m),
      createdAt: new Date().toISOString(),
    }))
    updateCriterion(application.id, criterion.name, { chatHistory: toStore })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, status])

  const isLoading = status === 'streaming' || status === 'submitted'

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (pendingMessage && !isLoading) {
      sendMessage({ text: pendingMessage })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingMessage])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim() || isLoading) return
    sendMessage({ text: chatInput })
    setChatInput('')
  }

  const welcomeMessage = `I'm here to help you build a strong case for the **${criterion.name}** criterion. Ask me anything — what evidence you need, whether your documents qualify, or next steps.`

  return (
    <div className="flex flex-col h-full border-l overflow-hidden">
      <div className="px-4 py-3 border-b shrink-0">
        <h3 className="text-sm font-semibold">Case Advisor</h3>
        <p className="text-xs text-muted-foreground">{criterion.name}</p>
      </div>

      {/* Messages area: flex-1 + min-h-0 ensures it shrinks and scrolls within the flex container */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3">
        <div className="space-y-3">
          <div className="flex justify-start">
            <div className="max-w-[90%] rounded-xl px-3 py-2 text-sm bg-muted">
              <div className="prose prose-sm max-w-none text-foreground prose-headings:text-foreground prose-strong:text-foreground prose-p:my-0">
                <ReactMarkdown>{welcomeMessage}</ReactMarkdown>
              </div>
            </div>
          </div>

          {messages.map((m) => {
            const text = getMessageText(m)
            return (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[90%] rounded-xl px-3 py-2 text-sm ${
                    m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'
                  }`}
                >
                  {m.role === 'assistant' ? (
                    <div className="prose prose-sm max-w-none text-foreground prose-headings:text-foreground prose-strong:text-foreground prose-p:my-0">
                      <ReactMarkdown>{text}</ReactMarkdown>
                    </div>
                  ) : (
                    text
                  )}
                </div>
              </div>
            )
          })}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-xl px-3 py-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-3 border-t flex gap-2 shrink-0">
        <Textarea
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          placeholder="Is my evidence strong enough?"
          className="min-h-0 h-[72px] resize-none text-sm"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleSubmit(e as unknown as React.FormEvent)
            }
          }}
        />
        <Button
          type="submit"
          size="icon"
          disabled={isLoading || !chatInput.trim()}
          className="h-[72px] w-9 shrink-0"
        >
          <Send className="h-3.5 w-3.5" />
        </Button>
      </form>
    </div>
  )
}
