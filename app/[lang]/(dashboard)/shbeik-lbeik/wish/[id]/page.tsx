import { WishForm } from '@/components/WishForm'
import { wishServerApi } from '@/services/wishes/server'
import { notFound } from 'next/navigation'

export default async function EditWishPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  let wish
  try {
    wish = await wishServerApi.get('community', id)
  } catch {
    notFound()
  }

  if (!wish.canEdit) notFound()

  return (
    <WishForm
      family="shbeik"
      mode="edit"
      wishId={id}
      suggestions={[]}
      initialWish={{
        title: wish.title,
        category: wish.category,
        description: wish.description,
        impact: wish.impact ?? '',
      }}
    />
  )
}
