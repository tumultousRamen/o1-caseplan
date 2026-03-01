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

export function BiographicalInfoCard({ application, onUpdate }: Props) {
  const [fields, setFields] = useState(application.biographical)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const handleChange = (key: keyof typeof fields, value: string) => {
    const updated = { ...fields, [key]: value }
    setFields(updated)
    const app = updateApplication(application.id, { biographical: updated })
    if (app) onUpdate(app)
  }

  const handleFiles = useCallback(
    async (files: FileList) => {
      setIsUploading(true)
      try {
        let accumulatedDocs: UploadedDoc[] = [...(application.documents || [])]
        let accumulatedFields = { ...fields }

        for (const file of Array.from(files)) {
          const { doc, fields: extracted } = await uploadAndProcess(file, 'Biographical')

          accumulatedFields = {
            countryOfBirth: extracted.countryOfBirth || accumulatedFields.countryOfBirth,
            currentVisa: extracted.currentVisa || accumulatedFields.currentVisa,
            address: extracted.address || accumulatedFields.address,
          }
          accumulatedDocs = [...accumulatedDocs, doc]

          setFields(accumulatedFields)
          const updated = updateApplication(application.id, {
            biographical: accumulatedFields,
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

  const bioDocs = (application.documents || []).filter((d) => d.criterionName === 'Biographical')

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Biographical Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Country of Birth</label>
            <Input
              value={fields.countryOfBirth}
              onChange={(e) => handleChange('countryOfBirth', e.target.value)}
              placeholder="India"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Current Visa Status</label>
            <Input
              value={fields.currentVisa}
              onChange={(e) => handleChange('currentVisa', e.target.value)}
              placeholder="H-1B"
            />
          </div>
          <div className="col-span-2 space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Address</label>
            <Input
              value={fields.address}
              onChange={(e) => handleChange('address', e.target.value)}
              placeholder="123 Main St, San Francisco, CA 94105"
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
          onClick={() => document.getElementById('bio-doc-input')?.click()}
        >
          <input
            id="bio-doc-input"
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
              <span>Drop passport or visa documents here</span>
            </div>
          )}
        </div>

        {bioDocs.length > 0 && (
          <p className="text-xs text-muted-foreground">
            {bioDocs.length} document{bioDocs.length > 1 ? 's' : ''} uploaded
          </p>
        )}
      </CardContent>
    </Card>
  )
}
