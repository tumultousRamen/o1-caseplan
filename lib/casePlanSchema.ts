import { z } from 'zod'

export const criterionCardSchema = z.object({
  name: z.string(),
  whyItFits: z.string(),
  evidenceToGather: z.array(z.string()),
})

export const casePlanSchema = z.object({
  snapshot: z.string(),
  criteria: z.array(criterionCardSchema),
  criteriaToSkip: z.array(z.object({
    name: z.string(),
    reason: z.string(),
  })),
  totalityNote: z.string(),
})

export type CasePlan = z.infer<typeof casePlanSchema>
export type CriterionCard = z.infer<typeof criterionCardSchema>
