import { anthropic } from '@ai-sdk/anthropic'
import { streamText } from 'ai'
import { casePlanPrompt } from '@/lib/systemPrompts'

export const maxDuration = 60

export async function POST(req: Request) {
  const { applicantContext } = await req.json()

  const result = streamText({
    model: anthropic('claude-sonnet-4-5'),
    prompt: casePlanPrompt(applicantContext),
    maxOutputTokens: 2000,
  })

  return result.toTextStreamResponse()
}
