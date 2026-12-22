import { namlyaServerApi } from '@/services/namlya/server'
import { notFound } from 'next/navigation'
import { EditDraftResourceForm, EditDraftServiceForm } from './form'

export default async function EditDraftPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  let draft
  try {
    draft = await namlyaServerApi.draftDetail(id)
  } catch {
    notFound()
  }

  if (!draft.canEdit) notFound()

  if (draft.category === 'material_resource') {
    return <EditDraftResourceForm draft={draft} />
  }

  return <EditDraftServiceForm draft={draft} />
}
