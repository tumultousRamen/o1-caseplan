import { redirect } from 'next/navigation'

export default function ApplicationPage({ params }: { params: { id: string } }) {
  redirect(`/applications/${params.id}/overview`)
}
