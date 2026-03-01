'use client'

import { useState, useCallback } from 'react'
import { CriteriaState, Application } from '@/types'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { updateCriterion } from '@/lib/storage'
import { Loader2, RefreshCw } from 'lucide-react'
import ReactMarkdown from 'react-markdown'

interface Props {
  criterion: CriteriaState
  application: Application
  onUpdate: (app: Application) => void
}

function buildApplicantContext(app: Application, criterion: CriteriaState): string {
  const bg = app.caseBackground
  const bio = app.biographical
  const docs = criterion.documents.map((d) => d.name).join(', ')
  return `Name: ${bg.firstName} ${bg.lastName}
Position: ${bg.position} at ${bg.company}
Country of Birth: ${bio.countryOfBirth}
Current Visa: ${bio.currentVisa}
Documents uploaded for this criterion: ${docs || 'None yet'}`
}

export function StrategySheet({ criterion, application, onUpdate }: Props) {
  const [isGenerating, setIsGenerating] = useState(false)
  const applicantContext = buildApplicantContext(application, criterion)

  const generateStrategy = useCallback(async () => {
    setIsGenerating(true)
    try {
      const res = await fetch('/api/strategy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          criterionName: criterion.name,
          applicantContext,
        }),
      })
      if (!res.body) return

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')
        for (const line of lines) {
          if (line.startsWith('0:')) {
            try {
              const text = JSON.parse(line.slice(2))
              fullText += text
              // Update in real-time via storage
              const app = updateCriterion(application.id, criterion.name, {
                strategySheet: fullText,
                status: 'in_progress',
              })
              if (app) onUpdate(app)
            } catch {}
          }
        }
      }
    } finally {
      setIsGenerating(false)
    }
  }, [criterion, application.id, applicantContext, onUpdate])

  const sheet = criterion.strategySheet

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b shrink-0">
        <div>
          <h2 className="font-semibold">{criterion.name}</h2>
          <p className="text-xs text-muted-foreground">{criterion.description}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={generateStrategy}
          disabled={isGenerating}
          className="text-xs gap-1 shrink-0"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <RefreshCw className="h-3 w-3" />
              {sheet ? 'Regenerate' : 'Generate Strategy'}
            </>
          )}
        </Button>
      </div>

      <div className="flex-1 overflow-hidden relative">
        {isGenerating && (
          <div className="absolute inset-0 bg-background/70 flex items-center justify-center z-10">
            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-background border rounded-full px-4 py-2 shadow-sm">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Analyzing your documents...
            </div>
          </div>
        )}

        {!sheet && !isGenerating ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8 text-muted-foreground">
            <p className="text-sm mb-3">
              Generate a strategy sheet to understand what evidence you need and assess your current standing.
            </p>
            <Button onClick={generateStrategy} size="sm">
              Generate Strategy
            </Button>
          </div>
        ) : (
          <ScrollArea className="h-full">
            <div className="p-4 prose prose-sm max-w-none text-foreground prose-headings:text-foreground prose-strong:text-foreground prose-p:text-foreground prose-li:text-foreground">
              <ReactMarkdown>{sheet}</ReactMarkdown>
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  )
}
