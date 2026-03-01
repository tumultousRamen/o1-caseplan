import { anthropic } from '@ai-sdk/anthropic'
import { streamText, convertToModelMessages, UIMessage } from 'ai'
import { chatSystemPrompt, overallChatSystemPrompt } from '@/lib/systemPrompts'

export const maxDuration = 60

export async function POST(req: Request) {
  const url = new URL(req.url)
  const criterionFromUrl = url.searchParams.get('criterion') || ''

  const { messages, criterionName: criterionFromBody, strategySheet, uploadedDocs, applicantContext, beneficiaryBackground } = await req.json()

  // URL param is authoritative (always serialized correctly); body is fallback
  const criterionName = criterionFromUrl || criterionFromBody || ''

  const systemPrompt = criterionName
    ? chatSystemPrompt(criterionName, strategySheet || '', uploadedDocs || '', applicantContext || '', beneficiaryBackground || '')
    : overallChatSystemPrompt(applicantContext || '', beneficiaryBackground || '')

  const modelMessages = await convertToModelMessages(messages as UIMessage[])

  const result = streamText({
    model: anthropic('claude-sonnet-4-5'),
    system: systemPrompt,
    messages: modelMessages,
    maxOutputTokens: 1500,
  })

  return result.toUIMessageStreamResponse()
}
