import { Application, CriteriaState } from '@/types'

const STORAGE_KEY = 'o1_applications'

const DEFAULT_CRITERIA: CriteriaState[] = [
  {
    name: 'Extraordinary Achievement',
    description: 'Awards or prizes for excellence in the field',
    status: 'not_started',
    documents: [],
    strategySheet: '',
    strategySheetData: null,
    chatHistory: [],
  },
  {
    name: 'Membership',
    description: 'Membership in associations requiring outstanding achievements',
    status: 'not_started',
    documents: [],
    strategySheet: '',
    strategySheetData: null,
    chatHistory: [],
  },
  {
    name: 'Published Material',
    description: 'Published material about the alien in professional publications',
    status: 'not_started',
    documents: [],
    strategySheet: '',
    strategySheetData: null,
    chatHistory: [],
  },
  {
    name: 'Judging',
    description: 'Participation as a judge of others\' work in the field',
    status: 'not_started',
    documents: [],
    strategySheet: '',
    strategySheetData: null,
    chatHistory: [],
  },
  {
    name: 'Original Contributions',
    description: 'Original scientific, scholarly, artistic contributions of major significance',
    status: 'not_started',
    documents: [],
    strategySheet: '',
    strategySheetData: null,
    chatHistory: [],
  },
  {
    name: 'Scholarly Articles',
    description: 'Authorship of scholarly articles in professional journals',
    status: 'not_started',
    documents: [],
    strategySheet: '',
    strategySheetData: null,
    chatHistory: [],
  },
  {
    name: 'Critical Role',
    description: 'Critical or essential role for distinguished organizations',
    status: 'not_started',
    documents: [],
    strategySheet: '',
    strategySheetData: null,
    chatHistory: [],
  },
  {
    name: 'High Remuneration',
    description: 'High salary or remuneration in relation to others in the field',
    status: 'not_started',
    documents: [],
    strategySheet: '',
    strategySheetData: null,
    chatHistory: [],
  },
]

function getAll(): Application[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function save(apps: Application[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(apps))
}

export function getAllApplications(): Application[] {
  return getAll()
}

export function getApplication(id: string): Application | null {
  return getAll().find((a) => a.id === id) ?? null
}

export function createApplication(partial: Partial<Application> = {}): Application {
  const app: Application = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    caseBackground: { firstName: '', lastName: '', position: '', company: '' },
    biographical: { countryOfBirth: '', currentVisa: '', address: '' },
    beneficiaryBackground: '',
    casePlan: '',
    casePlanData: null,
    criteria: DEFAULT_CRITERIA.map((c) => ({ ...c, documents: [], chatHistory: [] })),
    documents: [],
    ...partial,
  }
  const apps = getAll()
  apps.push(app)
  save(apps)
  return app
}

export function updateApplication(id: string, updates: Partial<Application>): Application | null {
  const apps = getAll()
  const idx = apps.findIndex((a) => a.id === id)
  if (idx === -1) return null
  apps[idx] = { ...apps[idx], ...updates }
  save(apps)
  return apps[idx]
}

export function updateCriterion(
  appId: string,
  criterionName: string,
  updates: Partial<CriteriaState>
): Application | null {
  const apps = getAll()
  const idx = apps.findIndex((a) => a.id === appId)
  if (idx === -1) return null
  const criteria = apps[idx].criteria.map((c) =>
    c.name === criterionName ? { ...c, ...updates } : c
  )
  apps[idx] = { ...apps[idx], criteria }
  save(apps)
  return apps[idx]
}

export function deleteApplication(id: string): void {
  save(getAll().filter((a) => a.id !== id))
}
