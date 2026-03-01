import { anthropic } from '@ai-sdk/anthropic'
import { streamText, convertToModelMessages, UIMessage } from 'ai'
import { chatSystemPrompt, overallChatSystemPrompt } from '@/lib/systemPrompts'

export const maxDuration = 60

export async function POST(req: Request) {
  const { messages, criterionName, strategySheet, uploadedDocs, applicantContext } = await req.json()

  const systemPrompt = criterionName
    ? chatSystemPrompt(criterionName, strategySheet || '', uploadedDocs || '', applicantContext || '')
    : overallChatSystemPrompt(applicantContext || '')

  const modelMessages = await convertToModelMessages(messages as UIMessage[])

  const result = streamText({
    model: anthropic('claude-sonnet-4-5'),
    system: systemPrompt,
    messages: modelMessages,
    maxOutputTokens: 1500,
  })

  return result.toUIMessageStreamResponse()
}
