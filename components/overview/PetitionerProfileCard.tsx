'use client'

import { useState } from 'react'
import { Application } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChevronDown, ChevronUp, User } from 'lucide-react'
import ReactMarkdown from 'react-markdown'

interface Props {
  application: Application
}

export function BeneficiaryBackgroundCard({ application }: Props) {
  const [isExpanded, setIsExpanded] = useState(false)
  const profile = application.beneficiaryBackground

  if (!profile) return null

  return (
    <Card>
      <CardHeader
        className="cursor-pointer select-none py-3"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-base">Beneficiary Background</CardTitle>
          </div>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">
          AI-synthesized profile of the beneficiary, updated as documents are uploaded
        </p>
      </CardHeader>
      {isExpanded && (
        <CardContent>
          <div className="prose prose-sm max-w-none text-foreground prose-headings:text-foreground prose-strong:text-foreground prose-p:text-foreground prose-li:text-foreground prose-h2:text-sm prose-h2:font-semibold prose-h2:mt-3 prose-h2:mb-1">
            <ReactMarkdown>{profile}</ReactMarkdown>
          </div>
        </CardContent>
      )}
    </Card>
  )
}
