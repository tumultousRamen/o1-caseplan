'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams } from 'next/navigation'
import { Application, UploadedDoc } from '@/types'
import { getApplication } from '@/lib/storage'
import { CriteriaList } from '@/components/criteria/CriteriaList'
import { StrategySheet } from '@/components/criteria/StrategySheet'
import { DocumentGrid } from '@/components/criteria/DocumentGrid'
import { CriteriaChat } from '@/components/criteria/CriteriaChat'
import { Loader2 } from 'lucide-react'

const MIN_CHAT_WIDTH = 240
const MAX_CHAT_WIDTH = 600
const DEFAULT_CHAT_WIDTH = 320

export default function CriteriaPage() {
  const { id } = useParams<{ id: string }>()
  const [application, setApplication] = useState<Application | null>(null)
  const [selectedCriterion, setSelectedCriterion] = useState<string>('')
  const [pendingChatMessage, setPendingChatMessage] = useState<string | undefined>()
  const [chatWidth, setChatWidth] = useState(DEFAULT_CHAT_WIDTH)
  const isDragging = useRef(false)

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

  // Called once per upload batch with all UploadedDoc objects
  const handleDocUploaded = useCallback((docs: UploadedDoc[]) => {
    const docLines = docs
      .map((d) => `• "${d.name}"${d.summary ? ' — ' + d.summary : ''}`)
      .join('\n')
    setPendingChatMessage(
      `I just uploaded the following document(s) for the **${selectedCriterion}** criterion:\n${docLines}\n\n` +
        `Can you assess whether ${docs.length === 1 ? 'it helps' : 'they help'} my case for **${selectedCriterion}** and what else I still need?`,
    )
    setTimeout(() => setPendingChatMessage(undefined), 100)
  }, [selectedCriterion])

  const handleDragStart = useCallback(
    (e: React.MouseEvent) => {
      isDragging.current = true
      const startX = e.clientX
      const startWidth = chatWidth

      const onMove = (e: MouseEvent) => {
        if (!isDragging.current) return
        const delta = startX - e.clientX
        setChatWidth(Math.max(MIN_CHAT_WIDTH, Math.min(MAX_CHAT_WIDTH, startWidth + delta)))
      }

      const onUp = () => {
        isDragging.current = false
        document.removeEventListener('mousemove', onMove)
        document.removeEventListener('mouseup', onUp)
      }

      document.addEventListener('mousemove', onMove)
      document.addEventListener('mouseup', onUp)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chatWidth],
  )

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
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <div className="flex-1 overflow-hidden">
            <StrategySheet
              key={selectedCriterion}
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

      {/* Drag handle */}
      {criterion && (
        <div
          className="w-1 bg-border hover:bg-primary/40 active:bg-primary/60 cursor-col-resize shrink-0 transition-colors"
          onMouseDown={handleDragStart}
          title="Drag to resize"
        />
      )}

      {/* Right: resizable chat — key forces remount when criterion changes so chat context is always correct */}
      {criterion && (
        <div style={{ width: chatWidth }} className="shrink-0 flex flex-col overflow-hidden">
          <CriteriaChat
            key={selectedCriterion}
            criterion={criterion}
            application={application}
            pendingMessage={pendingChatMessage}
          />
        </div>
      )}
    </div>
  )
}
