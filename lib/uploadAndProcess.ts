import { UploadedDoc } from '@/types'

export interface ProcessResult {
  doc: UploadedDoc
  fields: {
    firstName?: string
    lastName?: string
    position?: string
    company?: string
    countryOfBirth?: string
    currentVisa?: string
    address?: string
  }
}

export async function uploadAndProcess(
  file: File,
  criterionName?: string,
): Promise<ProcessResult> {
  // 1. Upload to get a URL/ID
  const formData = new FormData()
  formData.append('file', file)
  const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData })
  const { doc: rawDoc } = await uploadRes.json()

  // 2. Process: AI extracts readable name, summary, text, fields
  const processRes = await fetch('/api/process-document', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      dataUrl: rawDoc.url,
      mimeType: file.type || 'application/octet-stream',
      originalName: file.name,
    }),
  })
  const processed = await processRes.json()

  // 3. Assemble the full UploadedDoc
  const doc: UploadedDoc = {
    id: rawDoc.id,
    name: processed.readableName || file.name,
    originalName: file.name,
    url: rawDoc.url,
    type: file.type || rawDoc.type || 'application/octet-stream',
    uploadedAt: rawDoc.uploadedAt || new Date().toISOString(),
    criterionName,
    summary: processed.summary || '',
    text: processed.text || '',
  }

  return { doc, fields: processed.fields || {} }
}
