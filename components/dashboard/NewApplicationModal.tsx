'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Upload, FileText, Loader2, X } from 'lucide-react'
import { createApplication, updateApplication } from '@/lib/storage'

interface Props {
  open: boolean
  onClose: () => void
}

export function NewApplicationModal({ open, onClose }: Props) {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [step, setStep] = useState<'upload' | 'processing'>('upload')

  const handleFile = useCallback((f: File) => {
    if (f.type === 'application/pdf' || f.type.startsWith('text/') || f.name.endsWith('.pdf') || f.name.endsWith('.txt') || f.name.endsWith('.doc') || f.name.endsWith('.docx')) {
      setFile(f)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }, [handleFile])

  const handleSkip = () => {
    const app = createApplication()
    router.push(`/applications/${app.id}/overview`)
    onClose()
  }

  const handleSubmit = async () => {
    if (!file) return
    setIsProcessing(true)
    setStep('processing')

    try {
      const formData = new FormData()
      formData.append('file', file)
      const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData })
      const { doc } = await uploadRes.json()

      // Read file text for extraction
      const text = await file.text().catch(() => '')
      const extractRes = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentText: text, documentUrl: doc?.url }),
      })
      const { data } = await extractRes.json()

      const app = createApplication({
        caseBackground: {
          firstName: data?.firstName || '',
          lastName: data?.lastName || '',
          position: data?.position || '',
          company: data?.company || '',
        },
        biographical: {
          countryOfBirth: data?.countryOfBirth || '',
          currentVisa: data?.currentVisa || '',
          address: data?.address || '',
        },
        documents: doc ? [{ ...doc, criterionName: 'Case Background' }] : [],
      })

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
      setFile(null)
      setStep('upload')
      onClose()
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Start New Application</DialogTitle>
          <DialogDescription>
            Upload your resume to get started. We'll extract your information automatically.
          </DialogDescription>
        </DialogHeader>

        {step === 'upload' ? (
          <div className="space-y-4">
            <div
              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
                isDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
              }`}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => document.getElementById('resume-input')?.click()}
            >
              <input
                id="resume-input"
                type="file"
                className="hidden"
                accept=".pdf,.txt,.doc,.docx"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
              {file ? (
                <div className="flex items-center justify-center gap-3">
                  <FileText className="h-8 w-8 text-primary" />
                  <div className="text-left">
                    <p className="font-medium text-sm">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(0)} KB</p>
                  </div>
                  <button
                    className="ml-auto p-1 hover:bg-muted rounded"
                    onClick={(e) => { e.stopPropagation(); setFile(null) }}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                  <p className="text-sm font-medium">Drop your resume here</p>
                  <p className="text-xs text-muted-foreground">PDF, DOC, or TXT · Click to browse</p>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={handleSkip}>
                Skip for now
              </Button>
              <Button className="flex-1" disabled={!file} onClick={handleSubmit}>
                Continue
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center space-y-3">
            <Loader2 className="h-8 w-8 mx-auto animate-spin text-primary" />
            <p className="font-medium">Analyzing your resume...</p>
            <p className="text-sm text-muted-foreground">Extracting your information with AI</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
