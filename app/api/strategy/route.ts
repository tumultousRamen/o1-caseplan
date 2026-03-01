import { anthropic } from '@ai-sdk/anthropic'
import { streamText } from 'ai'
import { strategyPrompt } from '@/lib/systemPrompts'

export const maxDuration = 60

export async function POST(req: Request) {
  const { criterionName, applicantContext } = await req.json()

  const result = streamText({
    model: anthropic('claude-sonnet-4-5'),
    prompt: strategyPrompt(criterionName, applicantContext),
    maxOutputTokens: 1500,
  })

  return result.toTextStreamResponse()
}
