export type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

export type UploadedDoc = {
  id: string
  name: string
  url: string
  type: string
  uploadedAt: string
  criterionName?: string
}

export type CriteriaStatus = 'not_started' | 'in_progress' | 'complete'

export type CriteriaState = {
  name: string
  description: string
  status: CriteriaStatus
  documents: UploadedDoc[]
  strategySheet: string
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
  casePlan: string
  criteria: CriteriaState[]
  documents: UploadedDoc[]
}
