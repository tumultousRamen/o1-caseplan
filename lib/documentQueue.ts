import { getApplication, updateApplication } from './storage'

// Per-app serial promise chains to prevent race conditions
const queues = new Map<string, Promise<void>>()

export function enqueueBackgroundUpdate(
  appId: string,
  docName: string,
  docSummary: string,
  docText: string,
): Promise<void> {
  const current = queues.get(appId) ?? Promise.resolve()

  const next = current.then(async () => {
    try {
      const app = getApplication(appId)
      const currentBackground = app?.beneficiaryBackground ?? ''

      const res = await fetch('/api/update-background', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentBackground, docName, docSummary, docText }),
      })
      if (!res.body) return

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        fullText += decoder.decode(value, { stream: true })
      }

      if (fullText) {
        updateApplication(appId, { beneficiaryBackground: fullText })
      }
    } catch (err) {
      console.error('Background update failed:', err)
    }
  })

  queues.set(appId, next)
  return next
}
