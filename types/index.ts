import type { CasePlan } from '@/lib/casePlanSchema'
import type { StrategySheetData } from '@/lib/strategySheetSchema'

export type { CasePlan }
export type { StrategySheetData }

export type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

export type UploadedDoc = {
  id: string
  name: string          // AI-generated readable name (e.g. "Resume - Jane Smith")
  originalName: string  // raw filename from disk
  url: string
  type: string
  uploadedAt: string
  criterionName?: string
  summary: string       // AI 2-3 sentence summary
  text: string          // extracted text (truncated to ~6k chars)
}

export type CriteriaStatus = 'not_started' | 'in_progress' | 'complete'

export type CriteriaState = {
  name: string
  description: string
  status: CriteriaStatus
  documents: UploadedDoc[]
  strategySheet: string
  strategySheetData?: StrategySheetData | null
  chatHistory: Message[]
}

export type Application = {
  id: string
  createdAt: string
  caseBackground: {
    firstName: string
    lastName: string
    position: string
    company: string
  }
  biographical: {
    countryOfBirth: string
    currentVisa: string
    address: string
  }
  beneficiaryBackground: string  // running AI-synthesized profile of the beneficiary, updated on each doc upload
  casePlan: string
  casePlanData?: CasePlan | null
  criteria: CriteriaState[]
  documents: UploadedDoc[]
}
