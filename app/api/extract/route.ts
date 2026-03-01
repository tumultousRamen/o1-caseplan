import { anthropic } from '@ai-sdk/anthropic'
import { generateText } from 'ai'
import { extractionPrompt } from '@/lib/systemPrompts'

export async function POST(req: Request) {
  const { documentText, documentUrl } = await req.json()

  const content = documentText || `Document URL: ${documentUrl}\nPlease extract information from this document.`

  const { text } = await generateText({
    model: anthropic('claude-sonnet-4-5'),
    system: extractionPrompt,
    messages: [
      {
        role: 'user',
        content: `Extract information from this document:\n\n${content}`,
      },
    ],
    maxOutputTokens: 1000,
  })

  try {
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
    const extracted = JSON.parse(cleaned)
    return Response.json({ success: true, data: extracted })
  } catch {
    return Response.json({ success: false, error: 'Failed to parse extraction' }, { status: 500 })
  }
}
