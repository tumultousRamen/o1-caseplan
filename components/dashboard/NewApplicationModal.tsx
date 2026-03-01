'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Upload, FileText, Loader2, X } from 'lucide-react'
import { createApplication } from '@/lib/storage'
import { uploadAndProcess } from '@/lib/uploadAndProcess'
import { enqueueBackgroundUpdate } from '@/lib/documentQueue'
import { UploadedDoc } from '@/types'

interface Props {
  open: boolean
  onClose: () => void
}

const ACCEPTED_TYPES = new Set([
  'application/pdf',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])

function isAccepted(f: File) {
  return (
    ACCEPTED_TYPES.has(f.type) ||
    f.name.endsWith('.pdf') ||
    f.name.endsWith('.txt') ||
    f.name.endsWith('.doc') ||
    f.name.endsWith('.docx')
  )
}


const STEPS: Record<string, string> = {
  upload: '',
  extracting: 'Extracting document information…',
  profiling: 'Building beneficiary profile…',
}

export function NewApplicationModal({ open, onClose }: Props) {
  const router = useRouter()
  const [files, setFiles] = useState<File[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [step, setStep] = useState<keyof typeof STEPS>('upload')

  const addFiles = useCallback((incoming: FileList | File[]) => {
    const accepted = Array.from(incoming).filter(isAccepted)
    setFiles((prev) => {
      const existing = new Set(prev.map((f) => f.name))
      return [...prev, ...accepted.filter((f) => !existing.has(f.name))]
    })
  }, [])

  const removeFile = (name: string) => setFiles((prev) => prev.filter((f) => f.name !== name))

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      addFiles(e.dataTransfer.files)
    },
    [addFiles],
  )

  const handleSkip = () => {
    const app = createApplication()
    router.push(`/applications/${app.id}/overview`)
    onClose()
  }

  const handleSubmit = async () => {
    if (!files.length) return
    setIsProcessing(true)
    setStep('extracting')

    try {
      // 1. Upload & extract all files
      let allDocs: UploadedDoc[] = []
      let mergedFields = {
        firstName: '',
        lastName: '',
        position: '',
        company: '',
        countryOfBirth: '',
        currentVisa: '',
        address: '',
      }

      for (const file of files) {
        const { doc, fields } = await uploadAndProcess(file, 'Case Background')
        allDocs.push(doc)
        mergedFields = {
          firstName: fields.firstName || mergedFields.firstName,
          lastName: fields.lastName || mergedFields.lastName,
          position: fields.position || mergedFields.position,
          company: fields.company || mergedFields.company,
          countryOfBirth: fields.countryOfBirth || mergedFields.countryOfBirth,
          currentVisa: fields.currentVisa || mergedFields.currentVisa,
          address: fields.address || mergedFields.address,
        }
      }

      // 2. Create application with extracted fields
      const app = createApplication({
        caseBackground: {
          firstName: mergedFields.firstName,
          lastName: mergedFields.lastName,
          position: mergedFields.position,
          company: mergedFields.company,
        },
        biographical: {
          countryOfBirth: mergedFields.countryOfBirth,
          currentVisa: mergedFields.currentVisa,
          address: mergedFields.address,
        },
        documents: allDocs,
      })

      // 3. Build beneficiary profile from all documents (serial to respect queue)
      setStep('profiling')
      for (const doc of allDocs) {
        await enqueueBackgroundUpdate(app.id, doc.name, doc.summary, doc.text)
      }

      router.push(`/applications/${app.id}/overview`)
      onClose()
    } catch (err) {
      console.error(err)
      setIsProcessing(false)
      setStep('upload')
    }
  }

  const handleClose = () => {
    if (!isProcessing) {
      setFiles([])
      setStep('upload')
      onClose()
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Start New Application</DialogTitle>
          <DialogDescription>
            Upload the beneficiary&apos;s resume and any supporting documents. We&apos;ll extract
            their information and generate an initial case strategy automatically.
          </DialogDescription>
        </DialogHeader>

        {step === 'upload' ? (
          <div className="space-y-4">
            {/* Drop zone */}
            <div
              className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-colors cursor-pointer ${
                isDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
              }`}
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => document.getElementById('modal-file-input')?.click()}
            >
              <input
                id="modal-file-input"
                type="file"
                className="hidden"
                accept=".pdf,.txt,.doc,.docx"
                multiple
                onChange={(e) => e.target.files && addFiles(e.target.files)}
              />
              <div className="space-y-1.5">
                <Upload className="h-7 w-7 mx-auto text-muted-foreground" />
                <p className="text-sm font-medium">Drop documents here</p>
                <p className="text-xs text-muted-foreground">
                  Resume, offer letter, equity agreement · PDF, DOC, TXT
                </p>
              </div>
            </div>

            {/* File list */}
            {files.length > 0 && (
              <div className="space-y-1.5">
                {files.map((f) => (
                  <div
                    key={f.name}
                    className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-lg text-sm"
                  >
                    <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0 overflow-hidden">
                      <p className="truncate text-xs font-medium">{f.name}</p>
                      <p className="text-xs text-muted-foreground">{(f.size / 1024).toFixed(0)} KB</p>
                    </div>
                    <button
                      className="p-0.5 hover:bg-muted rounded shrink-0"
                      onClick={(e) => {
                        e.stopPropagation()
                        removeFile(f.name)
                      }}
                    >
                      <X className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={handleSkip}>
                Skip for now
              </Button>
              <Button className="flex-1" disabled={!files.length} onClick={handleSubmit}>
                Continue
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-10 text-center space-y-3">
            <Loader2 className="h-8 w-8 mx-auto animate-spin text-primary" />
            <p className="font-medium text-sm">{STEPS[step]}</p>
            <p className="text-xs text-muted-foreground">This may take a moment…</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
