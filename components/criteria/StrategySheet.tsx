'use client'

import { useState, useEffect } from 'react'
import { experimental_useObject as useObject } from '@ai-sdk/react'
import { CriteriaState, Application, StrategySheetData } from '@/types'
import { Button } from '@/components/ui/button'
import { updateCriterion } from '@/lib/storage'
import { strategySheetSchema } from '@/lib/strategySheetSchema'
import { RefreshCw, AlertTriangle } from 'lucide-react'

interface Props {
  criterion: CriteriaState
  application: Application
  onUpdate: (app: Application) => void
}

function buildApplicantContext(app: Application, criterion: CriteriaState): string {
  const bg = app.caseBackground
  const bio = app.biographical
  const docs = criterion.documents
    .map((d) => `- ${d.name}${d.summary ? ': ' + d.summary : ''}`)
    .join('\n')
  return `Name: ${bg.firstName} ${bg.lastName}
Position: ${bg.position} at ${bg.company}
Country of Birth: ${bio.countryOfBirth}
Current Visa: ${bio.currentVisa}
Documents uploaded for this criterion:
${docs || 'None yet'}`
}

function serializeForChat(d: StrategySheetData): string {
  const lines = [
    `Viability: ${d.viabilityLabel} — ${d.viabilitySummary}`,
    '',
    'Evidence to gather:',
    ...d.evidenceChecklist.map(
      (e) => `- [${e.priority}] ${e.item}: ${e.whyItMatters} (${e.where})`
    ),
    '',
    `Key watchout: ${d.mainWatchout}`,
  ]
  if (d.comparableEvidenceNote) {
    lines.push('', `Comparable evidence: ${d.comparableEvidenceNote}`)
  }
  return lines.join('\n')
}

const VIABILITY_STYLES: Record<string, string> = {
  'Strong Fit': 'bg-green-50 text-green-700 border border-green-200',
  'Buildable': 'bg-yellow-50 text-yellow-700 border border-yellow-200',
  'Challenging': 'bg-orange-50 text-orange-700 border border-orange-200',
  'Not Recommended': 'bg-red-50 text-red-700 border border-red-200',
}

const PRIORITY_STYLES: Record<string, string> = {
  'Must Have': 'bg-blue-50 text-blue-700',
  'Strong Add': 'bg-violet-50 text-violet-700',
  'Nice to Have': 'bg-gray-100 text-gray-600',
}

export function StrategySheet({ criterion, application, onUpdate }: Props) {
  const [savedData, setSavedData] = useState<StrategySheetData | null>(
    criterion.strategySheetData ?? null
  )

  const { object: streamingData, submit, isLoading } = useObject({
    api: '/api/strategy',
    schema: strategySheetSchema,
    onFinish: ({ object }) => {
      if (!object) return
      const completeData = object as StrategySheetData
      setSavedData(completeData)
      const serialized = serializeForChat(completeData)
      const app = updateCriterion(application.id, criterion.name, {
        strategySheetData: completeData,
        strategySheet: serialized,
      })
      if (app) onUpdate(app)
    },
  })

  const data = isLoading ? null : (streamingData ?? savedData)

  // Auto-trigger on mount if no saved data
  useEffect(() => {
    if (!savedData && !isLoading) {
      const applicantContext = buildApplicantContext(application, criterion)
      submit({
        criterionName: criterion.name,
        applicantContext,
        beneficiaryBackground: application.beneficiaryBackground || '',
      })
    }
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleRegenerate() {
    const applicantContext = buildApplicantContext(application, criterion)
    submit({
      criterionName: criterion.name,
      applicantContext,
      beneficiaryBackground: application.beneficiaryBackground || '',
    })
  }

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
          onClick={handleRegenerate}
          disabled={isLoading}
          className="text-xs gap-1 shrink-0"
        >
          <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
          {data ? 'Regenerate' : 'Generate Strategy'}
        </Button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto">
        {isLoading && !data ? (
          // Streaming skeleton
          <div className="p-4 space-y-4 animate-pulse">
            <div className="h-7 w-32 bg-muted rounded-full" />
            <div className="h-4 w-3/4 bg-muted rounded" />
            <div className="space-y-3 pt-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="border rounded-lg p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-16 bg-muted rounded-full" />
                    <div className="h-4 w-40 bg-muted rounded" />
                  </div>
                  <div className="h-3 w-full bg-muted rounded" />
                  <div className="h-3 w-5/6 bg-muted rounded" />
                </div>
              ))}
            </div>
            <div className="border border-amber-200 rounded-lg p-3 bg-amber-50/50 space-y-2">
              <div className="h-4 w-24 bg-muted rounded" />
              <div className="h-3 w-full bg-muted rounded" />
            </div>
          </div>
        ) : data ? (
          <div className="p-4 space-y-4">
            {/* Viability badge + summary */}
            <div className="space-y-2">
              {data.viabilityLabel && (
                <span
                  className={`inline-block text-xs font-semibold px-3 py-1 rounded-full ${VIABILITY_STYLES[data.viabilityLabel] ?? 'bg-gray-100 text-gray-600'}`}
                >
                  {data.viabilityLabel}
                </span>
              )}
              {data.viabilitySummary && (
                <p className="text-sm text-foreground">{data.viabilitySummary}</p>
              )}
            </div>

            {/* Evidence checklist */}
            {data.evidenceChecklist && data.evidenceChecklist.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Evidence to Gather
                </p>
                <div className="space-y-2">
                  {data.evidenceChecklist.map((evidence, i) => {
                    if (!evidence) return null
                    return (
                      <div key={i} className="border rounded-lg p-3 space-y-1">
                        <div className="flex items-center gap-2">
                          {evidence.priority && (
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${PRIORITY_STYLES[evidence.priority] ?? 'bg-gray-100 text-gray-600'}`}
                            >
                              {evidence.priority}
                            </span>
                          )}
                          {evidence.item && (
                            <span className="text-sm font-medium">{evidence.item}</span>
                          )}
                        </div>
                        {evidence.whyItMatters && (
                          <p className="text-xs text-muted-foreground">{evidence.whyItMatters}</p>
                        )}
                        {evidence.where && (
                          <p className="text-xs italic text-muted-foreground">
                            Get it from: {evidence.where}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Watch out callout */}
            {data.mainWatchout && (
              <div className="flex gap-2 border border-amber-200 bg-amber-50 rounded-lg p-3">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-amber-800">Watch out</p>
                  <p className="text-xs text-amber-900">{data.mainWatchout}</p>
                </div>
              </div>
            )}

            {/* Comparable evidence — collapsible, only if non-null */}
            {data.comparableEvidenceNote && (
              <details className="border rounded-lg">
                <summary className="px-3 py-2 text-xs font-medium cursor-pointer select-none text-muted-foreground hover:text-foreground">
                  Comparable Evidence Option
                </summary>
                <p className="px-3 pb-3 text-xs text-muted-foreground">
                  {data.comparableEvidenceNote}
                </p>
              </details>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}
