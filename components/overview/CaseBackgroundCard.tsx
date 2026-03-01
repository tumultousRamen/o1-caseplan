'use client'

import { useState, useCallback } from 'react'
import { Application, UploadedDoc } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { getApplication, updateApplication } from '@/lib/storage'
import { uploadAndProcess } from '@/lib/uploadAndProcess'
import { enqueueBackgroundUpdate } from '@/lib/documentQueue'
import { Upload, Loader2 } from 'lucide-react'

interface Props {
  application: Application
  onUpdate: (app: Application) => void
}

export function CaseBackgroundCard({ application, onUpdate }: Props) {
  const [fields, setFields] = useState(application.caseBackground)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const handleChange = (key: keyof typeof fields, value: string) => {
    const updated = { ...fields, [key]: value }
    setFields(updated)
    const app = updateApplication(application.id, { caseBackground: updated })
    if (app) onUpdate(app)
  }

  const handleFiles = useCallback(
    async (files: FileList) => {
      setIsUploading(true)
      try {
        // Accumulate across all files to avoid overwriting previous doc additions
        let accumulatedDocs: UploadedDoc[] = [...(application.documents || [])]
        let accumulatedFields = { ...fields }

        for (const file of Array.from(files)) {
          const { doc, fields: extracted } = await uploadAndProcess(file, 'Case Background')

          accumulatedFields = {
            firstName: extracted.firstName || accumulatedFields.firstName,
            lastName: extracted.lastName || accumulatedFields.lastName,
            position: extracted.position || accumulatedFields.position,
            company: extracted.company || accumulatedFields.company,
          }
          accumulatedDocs = [...accumulatedDocs, doc]

          setFields(accumulatedFields)
          const updated = updateApplication(application.id, {
            caseBackground: accumulatedFields,
            documents: accumulatedDocs,
          })
          if (updated) onUpdate(updated)

          enqueueBackgroundUpdate(application.id, doc.name, doc.summary, doc.text).then(() => {
            const fresh = getApplication(application.id)
            if (fresh) onUpdate(fresh)
          })
        }
      } finally {
        setIsUploading(false)
      }
    },
    [application, fields, onUpdate],
  )

  const backgroundDocs = (application.documents || []).filter(
    (d) => d.criterionName === 'Case Background',
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Case Background</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">First Name</label>
            <Input
              value={fields.firstName}
              onChange={(e) => handleChange('firstName', e.target.value)}
              placeholder="Jane"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Last Name</label>
            <Input
              value={fields.lastName}
              onChange={(e) => handleChange('lastName', e.target.value)}
              placeholder="Smith"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Current Position</label>
            <Input
              value={fields.position}
              onChange={(e) => handleChange('position', e.target.value)}
              placeholder="Senior Engineer"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Current Company</label>
            <Input
              value={fields.company}
              onChange={(e) => handleChange('company', e.target.value)}
              placeholder="Acme Corp"
            />
          </div>
        </div>

        <div
          className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors cursor-pointer ${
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
          onClick={() => document.getElementById('bg-doc-input')?.click()}
        >
          <input
            id="bg-doc-input"
            type="file"
            className="hidden"
            multiple
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
          {isUploading ? (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Processing...
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Upload className="h-4 w-4" />
              <span>Drop resume or offer letter here</span>
            </div>
          )}
        </div>

        {backgroundDocs.length > 0 && (
          <p className="text-xs text-muted-foreground">
            {backgroundDocs.length} document{backgroundDocs.length > 1 ? 's' : ''} uploaded
          </p>
        )}
      </CardContent>
    </Card>
  )
}
