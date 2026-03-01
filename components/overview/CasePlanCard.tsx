'use client'

import { useState, useEffect, useRef } from 'react'
import { Application } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { updateApplication } from '@/lib/storage'
import { Loader2, Send, RefreshCw } from 'lucide-react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport, UIMessage } from 'ai'
import ReactMarkdown from 'react-markdown'

interface Props {
  application: Application
  onUpdate: (app: Application) => void
}

function buildApplicantContext(app: Application): string {
  const bg = app.caseBackground
  const bio = app.biographical
  const docs = (app.documents || []).map((d) => d.name).join(', ')
  return `Name: ${bg.firstName} ${bg.lastName}
Position: ${bg.position} at ${bg.company}
Country of Birth: ${bio.countryOfBirth}
Current Visa: ${bio.currentVisa}
Uploaded documents: ${docs || 'None yet'}
Criteria being pursued: ${app.criteria.map((c) => c.name).join(', ')}`
}

function getMessageText(message: UIMessage): string {
  return message.parts
    .filter((p) => p.type === 'text')
    .map((p) => (p as { type: 'text'; text: string }).text)
    .join('')
}

function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="prose prose-sm max-w-none text-foreground prose-headings:text-foreground prose-strong:text-foreground prose-p:text-foreground prose-li:text-foreground prose-ul:text-foreground">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  )
}

export function CasePlanCard({ application, onUpdate }: Props) {
  const [plan, setPlan] = useState(application.casePlan || '')
  const [isGenerating, setIsGenerating] = useState(false)
  const [showChat, setShowChat] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const applicantContext = buildApplicantContext(application)

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
      body: { applicantContext },
    }),
  })

  const isLoading = status === 'streaming' || status === 'submitted'

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const generatePlan = async () => {
    setIsGenerating(true)
    try {
      const res = await fetch('/api/case-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicantContext }),
      })
      if (!res.body) return

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        fullText += decoder.decode(value, { stream: true })
        setPlan(fullText)
      }

      const app = updateApplication(application.id, { casePlan: fullText })
      if (app) onUpdate(app)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim() || isLoading) return
    sendMessage({ text: chatInput })
    setChatInput('')
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Case Plan</CardTitle>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowChat(!showChat)}
              className="text-xs"
            >
              {showChat ? 'Hide chat' : 'Ask questions'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={generatePlan}
              disabled={isGenerating}
              className="text-xs gap-1"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <RefreshCw className="h-3 w-3" />
                  {plan ? 'Regenerate' : 'Generate'}
                </>
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!plan && !isGenerating ? (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">Generate your personalized case plan based on your documents.</p>
            <Button onClick={generatePlan} className="mt-3" size="sm">
              Generate Case Plan
            </Button>
          </div>
        ) : (
          <div className="relative">
            {isGenerating && (
              <div className="absolute inset-0 bg-background/60 flex items-center justify-center rounded-lg z-10">
                <div className="flex items-center gap-2 text-sm text-muted-foreground bg-background border rounded-full px-3 py-1.5">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Updating...
                </div>
              </div>
            )}
            <ScrollArea className="max-h-[400px] pr-2">
              <MarkdownContent content={plan} />
            </ScrollArea>
          </div>
        )}

        {showChat && (
          <div className="border rounded-xl overflow-hidden">
            <div className="bg-muted/30 px-3 py-2 border-b">
              <p className="text-xs font-medium text-muted-foreground">Ask about your case plan</p>
            </div>
            <ScrollArea className="h-48 p-3">
              {messages.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">
                  Ask questions about your O-1 case strategy
                </p>
              ) : (
                <div className="space-y-3">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                          m.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        {getMessageText(m)}
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </ScrollArea>
            <form onSubmit={handleChatSubmit} className="flex gap-2 p-3 border-t">
              <Textarea
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="What are my strongest criteria?"
                className="min-h-0 h-9 resize-none text-sm"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleChatSubmit(e as unknown as React.FormEvent)
                  }
                }}
              />
              <Button type="submit" size="icon" disabled={isLoading || !chatInput.trim()} className="h-9 w-9 shrink-0">
                <Send className="h-3.5 w-3.5" />
              </Button>
            </form>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
