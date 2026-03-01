'use client'

import { useState, useEffect } from 'react'
import { Application } from '@/types'
import { getAllApplications, deleteApplication } from '@/lib/storage'
import { ApplicationCard } from '@/components/dashboard/ApplicationCard'
import { NewApplicationModal } from '@/components/dashboard/NewApplicationModal'
import { Button } from '@/components/ui/button'
import { Plus, FileSearch } from 'lucide-react'

export default function Dashboard() {
  const [applications, setApplications] = useState<Application[]>([])
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    setApplications(getAllApplications())
  }, [])

  const handleDelete = (id: string) => {
    if (!confirm('Delete this application?')) return
    deleteApplication(id)
    setApplications(getAllApplications())
  }

  const handleModalClose = () => {
    setShowModal(false)
    setApplications(getAllApplications())
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight">O-1 Visa Onboarding</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Build a compelling extraordinary ability case</p>
          </div>
          <Button onClick={() => setShowModal(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            New Application
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {applications.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
              <FileSearch className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold mb-2">No applications yet</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto text-sm">
              Start by creating a new application. Upload your resume and we&apos;ll build your O-1A case strategy.
            </p>
            <Button onClick={() => setShowModal(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Start New Application
            </Button>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                Applications ({applications.length})
              </h2>
            </div>
            <div className="space-y-3">
              {applications.map((app) => (
                <ApplicationCard
                  key={app.id}
                  application={app}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      <NewApplicationModal open={showModal} onClose={handleModalClose} />
    </div>
  )
}
