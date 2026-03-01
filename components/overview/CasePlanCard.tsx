'use client'

import { useEffect, useState } from 'react'
import { Application } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { updateApplication } from '@/lib/storage'
import { Loader2, RefreshCw, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { experimental_useObject as useObject } from '@ai-sdk/react'
import { casePlanSchema, CasePlan } from '@/lib/casePlanSchema'

interface Props {
  application: Application
  onUpdate: (app: Application) => void
}

function buildApplicantContext(app: Application): string {
  const bg = app.caseBackground
  const bio = app.biographical
  const docs = (app.documents || [])
    .map((d) => `- ${d.name}${d.summary ? ': ' + d.summary : ''}`)
    .join('\n')
  return `Name: ${bg.firstName} ${bg.lastName}
Position: ${bg.position} at ${bg.company}
Country of Birth: ${bio.countryOfBirth}
Current Visa: ${bio.currentVisa}
Uploaded documents:
${docs || 'None yet'}
Criteria being pursued: ${app.criteria.map((c) => c.name).join(', ')}`
}

export function CasePlanCard({ application, onUpdate }: Props) {
  const [savedPlan, setSavedPlan] = useState<CasePlan | null>(application.casePlanData ?? null)

  const { object: streamingPlan, submit, isLoading } = useObject({
    api: '/api/case-plan',
    schema: casePlanSchema,
    onFinish: ({ object }) => {
      if (!object) return
      setSavedPlan(object as CasePlan)
      const app = updateApplication(application.id, { casePlanData: object as CasePlan })
      if (app) onUpdate(app)
    },
  })

  const plan = isLoading ? null : (streamingPlan ?? savedPlan)

  const generatePlan = () => {
    const applicantContext = buildApplicantContext(application)
    submit({ applicantContext, beneficiaryBackground: application.beneficiaryBackground || '' })
  }

  // Auto-trigger on mount if no saved plan exists
  useEffect(() => {
    if (!savedPlan && !isLoading) {
      generatePlan()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Card className="flex flex-col">
      <CardHeader className="shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Case Strategy</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={generatePlan}
            disabled={isLoading}
            className="text-xs gap-1"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <RefreshCw className="h-3 w-3" />
                {plan ? 'Regenerate' : 'Generate'}
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-[320px] overflow-y-auto">
          {!plan && !isLoading ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
              <p className="text-sm">
                Generate your personalized case strategy based on the beneficiary&apos;s documents.
              </p>
              <Button onClick={generatePlan} className="mt-3" size="sm">
                Generate Case Strategy
              </Button>
            </div>
          ) : (
            <div className="relative h-full">
              {isLoading && !plan && (
                <div className="absolute inset-0 bg-background/60 flex items-center justify-center rounded-lg z-10">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground bg-background border rounded-full px-3 py-1.5">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Analyzing profile...
                  </div>
                </div>
              )}
              <div className="overflow-y-auto h-full pr-1">
                {plan && (
                  <div className="space-y-3">
                    {/* Snapshot */}
                    {plan.snapshot && (
                      <p className="text-sm text-muted-foreground italic">{plan.snapshot}</p>
                    )}

                    {/* Criterion cards */}
                    {plan.criteria?.filter((c): c is NonNullable<typeof c> => c != null).map((c) => (
                      <div key={c.name} className="border rounded-lg p-3 space-y-2">
                        <p className="text-sm font-semibold">{c.name}</p>
                        {c.whyItFits && (
                          <p className="text-xs text-muted-foreground">{c.whyItFits}</p>
                        )}
                        {(c.evidenceToGather?.length ?? 0) > 0 && (
                          <ul className="space-y-0.5">
                            {c.evidenceToGather!.map((item, i) => (
                              <li key={i} className="flex items-start gap-1.5 text-xs">
                                <span className="text-primary shrink-0 mt-px">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}

                    {/* Skip list */}
                    {(plan.criteriaToSkip?.length ?? 0) > 0 && (
                      <div className="text-xs text-muted-foreground border-t pt-2 space-y-0.5">
                        <p className="font-medium mb-1">Not recommended:</p>
                        {plan.criteriaToSkip!.filter((c): c is NonNullable<typeof c> => c != null).map((c) => (
                          <p key={c.name}>
                            <span className="font-medium">{c.name}</span>
                            {c.reason ? ` — ${c.reason}` : ''}
                          </p>
                        ))}
                      </div>
                    )}

                    {/* Totality note */}
                    {plan.totalityNote && (
                      <p className="text-xs text-muted-foreground border-t pt-2 italic">
                        {plan.totalityNote}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {plan && !isLoading && (
          <div className="flex items-center gap-2 rounded-lg bg-muted/50 border border-border/60 px-3 py-2.5 text-sm text-muted-foreground">
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span>
              Navigate to{' '}
              <Link
                href={`/applications/${application.id}/criteria`}
                className="font-medium text-primary underline-offset-2 hover:underline"
              >
                Criteria
              </Link>
              {' '}to build evidence and get tailored guidance for each criterion.
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
