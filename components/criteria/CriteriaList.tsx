'use client'

import { CriteriaState, CriteriaStatus } from '@/types'
import { cn } from '@/lib/utils'

interface Props {
  criteria: CriteriaState[]
  selectedName: string
  onSelect: (name: string) => void
}

const statusConfig: Record<CriteriaStatus, { color: string; label: string }> = {
  not_started: { color: 'bg-muted-foreground/30', label: 'Not started' },
  in_progress: { color: 'bg-blue-400', label: 'In progress' },
  complete: { color: 'bg-green-500', label: 'Complete' },
}

export function CriteriaList({ criteria, selectedName, onSelect }: Props) {
  return (
    <div className="w-[220px] shrink-0 border-r flex flex-col">
      <div className="px-4 py-3 border-b">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          O-1A Criteria
        </h3>
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        {criteria.map((criterion) => {
          const { color, label } = statusConfig[criterion.status]
          const isSelected = criterion.name === selectedName

          return (
            <button
              key={criterion.name}
              onClick={() => onSelect(criterion.name)}
              className={cn(
                'w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-muted/50 transition-colors border-b border-border/50',
                isSelected && 'bg-muted'
              )}
            >
              <span className={cn('mt-1.5 h-2 w-2 rounded-full shrink-0', color)} />
              <div>
                <p className={cn('text-sm font-medium leading-tight', isSelected && 'text-primary')}>
                  {criterion.name}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
              </div>
            </button>
          )
        })}
      </div>
      <div className="p-3 border-t">
        <p className="text-xs text-muted-foreground text-center">
          Meet 3+ criteria for O-1A
        </p>
      </div>
    </div>
  )
}
