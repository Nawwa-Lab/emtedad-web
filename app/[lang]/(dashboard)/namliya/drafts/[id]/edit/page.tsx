import { namlyaServerApi } from '@/services/namlya/server'
import { orNotFound } from '@/services/http/or-not-found'
import { notFound } from 'next/navigation'
import { EditDraftResourceForm, EditDraftServiceForm } from './form'

export default async function EditDraftPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const draft = await orNotFound(namlyaServerApi.draftDetail(id))

  if (!draft.canEdit) notFound()

  if (draft.category === 'material_resource') {
    return <EditDraftResourceForm draft={draft} />
  }

  return <EditDraftServiceForm draft={draft} />
}
