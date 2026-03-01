import { z } from 'zod'

export const evidenceItemSchema = z.object({
  item: z.string(),         // Specific document name, ≤ 10 words
  whyItMatters: z.string(), // 1 plain-English sentence, no legal citations
  where: z.string(),        // How/where to get it — specific and actionable
  priority: z.enum(['Must Have', 'Strong Add', 'Nice to Have']),
})

export const strategySheetSchema = z.object({
  viabilityLabel: z.enum(['Strong Fit', 'Buildable', 'Challenging', 'Not Recommended']),
  viabilitySummary: z.string(),  // 1-2 plain-English sentences, personalized to role
  evidenceChecklist: z.array(evidenceItemSchema), // 3-5 items
  mainWatchout: z.string(),       // #1 pitfall, 1-2 sentences, plain English
  comparableEvidenceNote: z.string().nullable(), // null unless genuinely applicable
})

export type StrategySheetData = z.infer<typeof strategySheetSchema>
export type EvidenceItem = z.infer<typeof evidenceItemSchema>
