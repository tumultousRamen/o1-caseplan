import { anthropic } from '@ai-sdk/anthropic'
import { streamText } from 'ai'
import { updateBackgroundSystemPrompt } from '@/lib/systemPrompts'

export const maxDuration = 60

export async function POST(req: Request) {
  const { currentBackground, docName, docSummary, docText } = await req.json()

  const userMessage = `NEW DOCUMENT: ${docName}

SUMMARY: ${docSummary || '(no summary)'}

EXTRACTED TEXT:
${(docText || '').slice(0, 4000) || '(no text extracted)'}

CURRENT BENEFICIARY PROFILE:
${currentBackground || '(no profile yet — this is the first document)'}

Update the beneficiary profile based on this new document.`

  const result = streamText({
    model: anthropic('claude-sonnet-4-5'),
    system: updateBackgroundSystemPrompt,
    prompt: userMessage,
    maxOutputTokens: 800,
  })

  return result.toTextStreamResponse()
}
