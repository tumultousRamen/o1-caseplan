'use client'

import { useState, useCallback } from 'react'
import { CriteriaState, Application, UploadedDoc } from '@/types'
import { Badge } from '@/components/ui/badge'
import { getApplication, updateCriterion } from '@/lib/storage'
import { uploadAndProcess } from '@/lib/uploadAndProcess'
import { enqueueBackgroundUpdate } from '@/lib/documentQueue'
import { Upload, FileText, Loader2 } from 'lucide-react'

interface Props {
  criterion: CriteriaState
  application: Application
  onUpdate: (app: Application) => void
  onDocUploaded?: (docs: UploadedDoc[]) => void
}

export function DocumentGrid({ criterion, application, onUpdate, onDocUploaded }: Props) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const handleFiles = useCallback(
    async (files: FileList) => {
      setIsUploading(true)
      try {
        const fileArray = Array.from(files)
        // Accumulate docs locally to avoid overwriting previous in multi-upload
        let currentDocs: UploadedDoc[] = [...criterion.documents]
        const uploadedDocs: UploadedDoc[] = []

        for (const file of fileArray) {
          const { doc } = await uploadAndProcess(file, criterion.name)
          currentDocs = [...currentDocs, doc]
          uploadedDocs.push(doc)

          const app = updateCriterion(application.id, criterion.name, {
            documents: currentDocs,
            status: criterion.status === 'not_started' ? 'in_progress' : criterion.status,
          })
          if (app) {
            onUpdate(app)
          }

          // Fire background update per doc; refresh state when each completes
          enqueueBackgroundUpdate(application.id, doc.name, doc.summary, doc.text).then(() => {
            const fresh = getApplication(application.id)
            if (fresh) onUpdate(fresh)
          })
        }

        // Trigger chat once for the entire batch, not per document
        if (uploadedDocs.length > 0) {
          onDocUploaded?.(uploadedDocs)
        }
      } finally {
        setIsUploading(false)
      }
    },
    [criterion, application.id, onUpdate, onDocUploaded],
  )

  const docs = criterion.documents

  return (
    <div className="border-t px-4 py-3">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
        Documents ({docs.length})
      </p>

      {docs.length > 0 && (
        <div className="grid grid-cols-2 gap-2 mb-3">
          {docs.map((doc) => (
            <a
              key={doc.id}
              href={doc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2 p-2 bg-muted/50 hover:bg-muted rounded-lg text-sm border border-border/50 transition-colors"
            >
              <FileText className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="truncate text-xs font-medium">{doc.name}</p>
                {doc.summary && (
                  <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{doc.summary}</p>
                )}
              </div>
              <Badge variant="outline" className="text-xs shrink-0">
                {doc.type?.split('/')[1]?.toUpperCase() || 'DOC'}
              </Badge>
            </a>
          ))}
        </div>
      )}

      <div
        className={`border-2 border-dashed rounded-lg p-3 text-center transition-colors cursor-pointer ${
          isDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
        }`}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setIsDragging(false)
          handleFiles(e.dataTransfer.files)
        }}
        onClick={() =>
          document.getElementById(`doc-input-${criterion.name.replace(/\s/g, '-')}`)?.click()
        }
      >
        <input
          id={`doc-input-${criterion.name.replace(/\s/g, '-')}`}
          type="file"
          className="hidden"
          multiple
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
        {isUploading ? (
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Processing...
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Upload className="h-3.5 w-3.5" />
            <span>Drop documents or click to upload</span>
          </div>
        )}
      </div>
    </div>
  )
}
