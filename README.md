# O-1A Visa Case Builder

An AI-powered tool that helps applicants build and organize their O-1A extraordinary ability visa case. Upload documents, get a structured case strategy, and work through each criterion with an AI advisor grounded in USCIS Policy Manual Vol. 2, Part M.

## What it does

- **Case strategy** — analyzes your profile and recommends which of the 8 O-1A criteria to pursue, with evidence checklists for each
- **Per-criterion strategy sheets** — viability signal, prioritized evidence list, and the #1 pitfall for each criterion
- **Document management** — upload evidence per criterion; AI summarizes each doc and builds a running beneficiary profile
- **Chat advisor** — criterion-scoped AI attorney that evaluates your uploaded documents against USCIS standards

All data is stored in `localStorage` — no database, no auth.

## Stack

- Next.js 16 (App Router), React 19, TypeScript, Tailwind, shadcn/ui
- AI: Vercel AI SDK + Anthropic (`claude-sonnet-4-5`)

## Local setup

**1. Clone and install**

```bash
git clone <repo-url>
cd o1-visa-onboarding
pnpm install
```

**2. Add your Anthropic API key**

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```
ANTHROPIC_API_KEY=sk-ant-...
```

Get a key at [console.anthropic.com](https://console.anthropic.com).

**3. Run**

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

**1. Push to GitHub, then import the repo at [vercel.com/new](https://vercel.com/new)**

**2. Add the environment variable**

In the Vercel project settings → Environment Variables:

```
ANTHROPIC_API_KEY = sk-ant-...
```

**3. Deploy**

Vercel auto-detects Next.js. No build configuration needed. The `maxDuration = 60` on API routes requires a Pro plan or higher (AI streaming routes can exceed the 10s hobby limit).

## Project structure

```
app/
  api/
    case-plan/        → structured case strategy (streamObject)
    strategy/         → per-criterion strategy sheet (streamObject)
    chat/             → criterion chat advisor (streamText)
    update-background/→ beneficiary profile synthesis
    process-document/ → document upload + extraction
  applications/[id]/
    overview/         → case strategy + biographical info
    criteria/         → per-criterion work area
components/
  overview/           → CasePlanCard, BiographicalInfoCard, etc.
  criteria/           → StrategySheet, CriteriaChat, DocumentGrid
lib/
  casePlanSchema.ts   → Zod schema for structured case plan
  strategySheetSchema.ts → Zod schema for strategy sheet cards
  systemPrompts.ts    → all AI prompts (3-layer architecture)
  uscisPolicy.ts      → USCIS policy reference data
  storage.ts          → localStorage CRUD
```
