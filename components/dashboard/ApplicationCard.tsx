'use client'

import { Application } from '@/types'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FileText, Trash2 } from 'lucide-react'
import Link from 'next/link'

interface Props {
  application: Application
  onDelete: (id: string) => void
}

export function ApplicationCard({ application, onDelete }: Props) {
  const { caseBackground, criteria, createdAt } = application
  const name = [caseBackground.firstName, caseBackground.lastName].filter(Boolean).join(' ') || 'Unnamed Applicant'
  const completedCriteria = criteria.filter((c) => c.status === 'complete').length
  const inProgressCriteria = criteria.filter((c) => c.status === 'in_progress').length
  const date = new Date(createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  return (
    <Card className="group hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-lg">{name}</h3>
            {caseBackground.position && (
              <p className="text-sm text-muted-foreground">
                {caseBackground.position}
                {caseBackground.company && ` · ${caseBackground.company}`}
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive"
            onClick={(e) => {
              e.preventDefault()
              onDelete(application.id)
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {completedCriteria > 0 && (
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                {completedCriteria} complete
              </Badge>
            )}
            {inProgressCriteria > 0 && (
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                {inProgressCriteria} in progress
              </Badge>
            )}
            {completedCriteria === 0 && inProgressCriteria === 0 && (
              <Badge variant="outline" className="text-muted-foreground">
                Not started
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">{date}</span>
            <Link href={`/applications/${application.id}/overview`}>
              <Button size="sm" variant="outline" className="gap-1">
                <FileText className="h-3.5 w-3.5" />
                Open
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
