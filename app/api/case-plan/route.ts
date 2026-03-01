import { anthropic } from '@ai-sdk/anthropic'
import { streamObject } from 'ai'
import { casePlanPrompt } from '@/lib/systemPrompts'
import { casePlanSchema } from '@/lib/casePlanSchema'

// Raised to 120s: casePlanPrompt injects ~3000 tokens of policy context; with maxOutputTokens=2000
// at ~30 tok/s, generation alone can reach 67s. 120s gives headroom on Vercel Pro.
export const maxDuration = 120

export async function POST(req: Request) {
  const { applicantContext, beneficiaryBackground } = await req.json()

  const result = streamObject({
    model: anthropic('claude-sonnet-4-5'),
    schema: casePlanSchema,
    prompt: casePlanPrompt(applicantContext, beneficiaryBackground || ''),
    maxOutputTokens: 2000,
  })

  return result.toTextStreamResponse()
}
