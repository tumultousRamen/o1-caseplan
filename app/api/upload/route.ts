import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const formData = await req.formData()
  const file = formData.get('file') as File | null

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }

  // For demo: convert to base64 data URL and store locally
  // In production, use Vercel Blob or similar
  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)
  const base64 = buffer.toString('base64')
  const mimeType = file.type || 'application/octet-stream'
  const dataUrl = `data:${mimeType};base64,${base64}`

  const doc = {
    id: crypto.randomUUID(),
    name: file.name,
    url: dataUrl,
    type: file.type,
    uploadedAt: new Date().toISOString(),
  }

  return NextResponse.json({ success: true, doc })
}
