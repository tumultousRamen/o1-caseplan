'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Application } from '@/types'
import { getApplication } from '@/lib/storage'
import { CaseBackgroundCard } from '@/components/overview/CaseBackgroundCard'
import { BiographicalInfoCard } from '@/components/overview/BiographicalInfoCard'
import { BeneficiaryBackgroundCard } from '@/components/overview/PetitionerProfileCard'
import { CasePlanCard } from '@/components/overview/CasePlanCard'
import { Loader2 } from 'lucide-react'

export default function OverviewPage() {
  const { id } = useParams<{ id: string }>()
  const [application, setApplication] = useState<Application | null>(null)

  useEffect(() => {
    const app = getApplication(id)
    setApplication(app)
  }, [id])

  if (!application) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const handleUpdate = (updated: Application) => {
    setApplication(updated)
  }

  const name =
    [application.caseBackground.firstName, application.caseBackground.lastName]
      .filter(Boolean)
      .join(' ') || 'New Application'

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-6xl mx-auto px-6 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold">{name}</h1>
          {application.caseBackground.position && (
            <p className="text-muted-foreground text-sm mt-1">
              {application.caseBackground.position}
              {application.caseBackground.company &&
                ` · ${application.caseBackground.company}`}
            </p>
          )}
        </div>

        {/* Two-column layout: left = background info, right = case strategy */}
        <div className="grid grid-cols-[2fr,3fr] gap-6 items-start">
          {/* Left column: Case Background + Biographical */}
          <div className="space-y-4">
            <CaseBackgroundCard application={application} onUpdate={handleUpdate} />
            <BiographicalInfoCard application={application} onUpdate={handleUpdate} />
          </div>

          {/* Right column: Case Strategy */}
          <div>
            <CasePlanCard application={application} onUpdate={handleUpdate} />
          </div>
        </div>

        {/* Bottom: Beneficiary Background (collapsible) */}
        {application.beneficiaryBackground && (
          <div className="mt-6">
            <BeneficiaryBackgroundCard application={application} />
          </div>
        )}
      </div>
    </div>
  )
}
