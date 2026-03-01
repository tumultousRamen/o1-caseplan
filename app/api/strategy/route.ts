import { anthropic } from '@ai-sdk/anthropic'
import { streamObject } from 'ai'
import { strategyPrompt } from '@/lib/systemPrompts'
import { strategySheetSchema } from '@/lib/strategySheetSchema'

export const maxDuration = 60

export async function POST(req: Request) {
  const { criterionName, applicantContext, beneficiaryBackground } = await req.json()

  const result = streamObject({
    model: anthropic('claude-sonnet-4-5'),
    schema: strategySheetSchema,
    prompt: strategyPrompt(criterionName, applicantContext, beneficiaryBackground || ''),
    maxOutputTokens: 800,
  })

  return result.toTextStreamResponse()
}
