import { anthropic } from '@ai-sdk/anthropic'
import { generateText, tool, zodSchema } from 'ai'
import { z } from 'zod'

export const maxDuration = 60

const documentSchema = z.object({
  readableName: z
    .string()
    .describe(
      'Human-readable descriptive name, e.g. "Resume - Jane Smith, Senior Engineer at Google" or "H-1B Approval Notice - Acme Corp"',
    ),
  summary: z
    .string()
    .describe('2-3 sentence professional summary of what this document contains and its key facts'),
  extractedText: z
    .string()
    .describe('Complete readable text extracted from the document, up to 6000 characters'),
  fields: z.object({
    firstName: z.string().describe('First name of the subject, or empty string'),
    lastName: z.string().describe('Last name of the subject, or empty string'),
    position: z.string().describe('Most recent job title/position, or empty string'),
    company: z.string().describe('Most recent employer/company, or empty string'),
    countryOfBirth: z.string().describe('Country of birth, or empty string'),
    currentVisa: z
      .string()
      .describe('Current visa status (e.g. H-1B, F-1, L-1), or empty string'),
    address: z.string().describe('Current address, or empty string'),
  }),
})

// zodSchema() bridges the Zod v4 schema to the AI SDK's internal Schema type,
// ensuring correct JSON Schema serialization when the tool definition is sent to Anthropic.
const extractDocumentTool = tool({
  description: 'Extract structured information from an immigration-related document',
  inputSchema: zodSchema(documentSchema),
})

export async function POST(req: Request) {
  const { dataUrl, mimeType, originalName } = await req.json()

  const base64 = (dataUrl as string).replace(/^data:[^;]+;base64,/, '')
  const isPdf =
    mimeType === 'application/pdf' || (dataUrl as string).startsWith('data:application/pdf')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let userContent: any

  if (isPdf) {
    userContent = [
      { type: 'file', data: base64, mediaType: 'application/pdf' },
      {
        type: 'text',
        text: `Original filename: "${originalName}"\n\nAnalyze this document and call the extractDocument tool with the extracted information.`,
      },
    ]
  } else {
    let textContent = ''
    try {
      textContent = Buffer.from(base64, 'base64').toString('utf-8')
    } catch {
      textContent = ''
    }
    userContent = `Original filename: "${originalName}"\n\nDocument content:\n${textContent.slice(0, 8000)}\n\nAnalyze this document and call the extractDocument tool with the extracted information.`
  }

  try {
    const result = await generateText({
      model: anthropic('claude-sonnet-4-5'),
      system:
        'You are an immigration document analyst for O-1A visa cases. Analyze the provided document and extract structured information using the extractDocument tool.',
      messages: [{ role: 'user', content: userContent }],
      tools: { extractDocument: extractDocumentTool },
      toolChoice: { type: 'tool', toolName: 'extractDocument' },
      maxOutputTokens: 2000,
    })

    const toolCall = result.staticToolCalls[0]
    if (!toolCall) {
      return Response.json({ readableName: originalName, summary: '', text: '', fields: {} })
    }

    const { readableName, summary, extractedText, fields } = toolCall.input
    return Response.json({
      readableName: readableName || originalName,
      summary: summary || '',
      text: (extractedText || '').slice(0, 6000),
      fields,
    })
  } catch (err) {
    console.error('[process-document] generateText error:', err)
    return Response.json({ readableName: originalName, summary: '', text: '', fields: {} })
  }
}
