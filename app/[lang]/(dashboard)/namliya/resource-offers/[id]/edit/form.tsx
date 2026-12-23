'use client'
import { Link, useRouter } from '@/i18n/navigation'
import { namlyaApi, type NamlyaOffer } from '@/services/namlya'
import { ChevronLeft } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { PostResourceFormValues } from '@/types/schemas/post-resource-schema'
import type { AttachedImage } from '@/components/ImageDropzone'
import { ResourceOfferForm, toCreateResourcePayloadFromForm } from '../../resource-offer-form'

function toFormDefaults(offer: NamlyaOffer): PostResourceFormValues {
  const price = offer.shahamhamValue ?? 0
  const pricingType: 'paid' | 'free' =
    offer.pricingMode === 'free' ? 'free' : price > 0 ? 'paid' : 'free'
  const unit = (offer.durationUnit ?? 'days').toLowerCase()
  const durationUnit: 'days' | 'hours' = unit === 'hours' ? 'hours' : 'days'

  const images: AttachedImage[] = offer.images
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((img, index) => ({
      id: img.imageId,
      file: new File([], img.imageId, { type: 'image/*' }),
      previewUrl: img.url,
      isMain: index === 0,
    }))

  const hasDeposit = offer.cashDepositEgp != null && offer.cashDepositEgp > 0
  const hasSuperv = offer.supervision != null

  return {
    images,
    title: offer.title,
    description: offer.description ?? '',
    category: offer.tags[0]?.name ?? '',
    pricingType,
    price: pricingType === 'paid' ? price : 0,
    duration: offer.duration != null ? ('specific' as const) : ('any' as const),
    specificDuration: offer.duration != null ? String(offer.duration) : '',
    durationUnit,
    from: offer.startsAt ?? '',
    to: offer.endsAt ?? '',
    cashDeposit: hasDeposit,
    depositValue: hasDeposit ? offer.cashDepositEgp! : undefined,
    supervisedUse: hasSuperv,
    supervisor: offer.assignedWorkerId ?? '',
    supervisorHours: hasSuperv ? offer.supervision!.hours : undefined,
    supervisorRate: hasSuperv ? offer.supervision!.hourlyRate : 5,
    supervisorPrice: hasSuperv
      ? (offer.supervision!.shahamhamValue ??
        offer.supervision!.hours * offer.supervision!.hourlyRate)
      : undefined,
  }
}

export function EditOfferForm({ offer, backHref }: { offer: NamlyaOffer; backHref: string }) {
  const t = useTranslations('postResourceNamliya')
  const router = useRouter()

  const onSubmit = async (data: PostResourceFormValues) => {
    try {
      const payload = toCreateResourcePayloadFromForm(data)
      const existingIds = (data.images ?? [])
        .filter((img) => img.file.size === 0)
        .map((img) => img.id)
      const newImages = (data.images ?? []).filter((img) => img.file.size > 0)

      await namlyaApi.update(offer.offerId, {
        ...payload,
        category: 'material_resource',
        imageIds: existingIds,
        tags: data.category
          ? data.category
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : undefined,
      })

      if (newImages.length > 0) {
        const form = new FormData()
        for (const img of newImages) form.append('files', img.file)
        await namlyaApi.uploadOfferImages(offer.offerId, form)
      }

      router.refresh()
      router.back()
    } catch (err) {
      console.error('Failed to update resource offer', err)
      throw err
    }
  }

  return (
    <>
      <Link
        href={backHref}
        className="inline-flex items-center gap-2.5 font-bold text-[15.5px] mb-4 text-ink font-body hover:text-red"
      >
        <span className="size-9.5 shrink-0 rounded-full border-[2.5px] border-ink bg-surface shadow-[3px_3px_0] shadow-ink grid place-items-center p-2.25 text-ink">
          <ChevronLeft className="w-full h-full rtl:rotate-180" />
        </span>
        <span>{t('backToNamliya')}</span>
      </Link>
      <div className="flex items-end gap-5 mb-6 flex-wrap">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)] leading-none font-normal">
          {t('editPageTitle')}
        </h1>
        <p className="font-medium font-body text-[17px] text-soft pb-2.5">{t('editPageDesc')}</p>
      </div>

      <ResourceOfferForm
        defaultValues={toFormDefaults(offer)}
        onSubmit={onSubmit}
        submitLabel={t('editSubmit')}
        isEdit
      />
    </>
  )
}
