'use client'

import { useState, useCallback } from 'react'
import { Application } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { updateApplication } from '@/lib/storage'
import { Upload, FileText, Loader2 } from 'lucide-react'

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

  const handleFiles = useCallback(async (files: FileList) => {
    setIsUploading(true)
    try {
      for (const file of Array.from(files)) {
        const formData = new FormData()
        formData.append('file', file)
        const res = await fetch('/api/upload', { method: 'POST', body: formData })
        const { doc } = await res.json()
        if (!doc) continue

        const text = await file.text().catch(() => '')
        if (text) {
          const extractRes = await fetch('/api/extract', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ documentText: text }),
          })
          const { data } = await extractRes.json()
          if (data) {
            const newFields = {
              countryOfBirth: data.countryOfBirth || fields.countryOfBirth,
              currentVisa: data.currentVisa || fields.currentVisa,
              address: data.address || fields.address,
            }
            setFields(newFields)
            const currentDocs = application.documents || []
            const app = updateApplication(application.id, {
              biographical: newFields,
              documents: [...currentDocs, { ...doc, criterionName: 'Biographical' }],
            })
            if (app) onUpdate(app)
            continue
          }
        }

        const currentDocs = application.documents || []
        const app = updateApplication(application.id, {
          documents: [...currentDocs, { ...doc, criterionName: 'Biographical' }],
        })
        if (app) onUpdate(app)
      }
    } finally {
      setIsUploading(false)
    }
  }, [application, fields])

  const bioDocs = (application.documents || []).filter(
    (d) => d.criterionName === 'Biographical'
  )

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
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFiles(e.dataTransfer.files) }}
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
              Uploading...
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Upload className="h-4 w-4" />
              <span>Drop passport or visa documents here</span>
            </div>
          )}
        </div>

        {bioDocs.length > 0 && (
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Uploaded</p>
            <div className="space-y-1">
              {bioDocs.map((doc) => (
                <div key={doc.id} className="flex items-center gap-2 text-sm p-2 bg-muted/50 rounded-md">
                  <FileText className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="truncate">{doc.name}</span>
                  <Badge variant="outline" className="ml-auto text-xs shrink-0">
                    {doc.type?.split('/')[1] || 'doc'}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
