'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { Application } from '@/types'
import { getApplication } from '@/lib/storage'
import { CriteriaList } from '@/components/criteria/CriteriaList'
import { StrategySheet } from '@/components/criteria/StrategySheet'
import { DocumentGrid } from '@/components/criteria/DocumentGrid'
import { CriteriaChat } from '@/components/criteria/CriteriaChat'
import { Loader2 } from 'lucide-react'

export default function CriteriaPage() {
  const { id } = useParams<{ id: string }>()
  const [application, setApplication] = useState<Application | null>(null)
  const [selectedCriterion, setSelectedCriterion] = useState<string>('')
  const [pendingChatMessage, setPendingChatMessage] = useState<string | undefined>()

  useEffect(() => {
    const app = getApplication(id)
    if (app) {
      setApplication(app)
      setSelectedCriterion(app.criteria[0]?.name || '')
    }
  }, [id])

  const handleUpdate = useCallback((updated: Application) => {
    setApplication(updated)
  }, [])

  const handleDocUploaded = useCallback((fileName: string) => {
    setPendingChatMessage(`I just uploaded "${fileName}". Can you assess whether this document helps my case for this criterion, and what else I might still need?`)
    // Clear after a moment so re-uploads trigger again
    setTimeout(() => setPendingChatMessage(undefined), 100)
  }, [])

  if (!application) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const criterion = application.criteria.find((c) => c.name === selectedCriterion)

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left rail: criteria list */}
      <CriteriaList
        criteria={application.criteria}
        selectedName={selectedCriterion}
        onSelect={setSelectedCriterion}
      />

      {/* Center: strategy sheet + documents */}
      {criterion && (
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden border-r">
          <div className="flex-1 overflow-hidden">
            <StrategySheet
              criterion={criterion}
              application={application}
              onUpdate={handleUpdate}
            />
          </div>
          <DocumentGrid
            criterion={criterion}
            application={application}
            onUpdate={handleUpdate}
            onDocUploaded={handleDocUploaded}
          />
        </div>
      )}

      {/* Right: chat */}
      {criterion && (
        <div className="w-[320px] shrink-0 flex flex-col overflow-hidden">
          <CriteriaChat
            criterion={criterion}
            application={application}
            pendingMessage={pendingChatMessage}
          />
        </div>
      )}
    </div>
  )
}
