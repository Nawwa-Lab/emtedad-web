import { ContextConflictDialog } from '@/components/ContextConflictDialog'
import { khalliServerApi } from '@/services/khalli/server'
import { toActivityDetailView, type ActivityDetailLabels } from '@/services/khalli'
import { getLocale, getTranslations } from 'next-intl/server'
import { RegistrationConfirmationView } from './view'

export default async function RegistrationConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [locale, tGlobal, tActivity, tCard, detailRes] = await Promise.all([
    getLocale(),
    getTranslations('global'),
    getTranslations('khalliKhalesActivity'),
    getTranslations('khalliOfferCard'),
    khalliServerApi.offerDetail(id),
  ])

  let previewRes
  try {
    previewRes = await khalliServerApi.activityPreview(id)
  } catch (err: unknown) {
    const status =
      (err as { status?: number }).status ?? (err as { statusCode?: number }).statusCode
    if (status === 403) {
      return (
        <ContextConflictDialog
          redirect={`/khalli-khales/activities/${id}/registration-confirmation`}
          backHref={`/khalli-khales/activities/${id}`}
        />
      )
    }
    throw err
  }

  const labels: ActivityDetailLabels = {
    seatPrice: tActivity('facts.price'),
    seats: tActivity('facts.seats'),
    date: tActivity('facts.date'),
    time: tActivity('facts.time'),
    place: tActivity('facts.place'),
    deadline: tActivity('facts.deadline'),
    available: tCard('available'),
    unavailable: tCard('unavailable'),
    free: tCard('free'),
    defaultCategory: tCard('defaultCategory'),
    currency: tGlobal('currency'),
  }

  const offer = toActivityDetailView(detailRes.data, locale, labels)
  const preview = previewRes.data

  return (
    <RegistrationConfirmationView
      activityId={id}
      offer={offer}
      preview={preview}
      currency={tGlobal('currency')}
    />
  )
}
