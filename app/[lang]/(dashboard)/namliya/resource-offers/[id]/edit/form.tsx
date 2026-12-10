'use client'
import { Link, useRouter } from '@/i18n/navigation'
import { namlyaApi, type NamlyaOffer } from '@/services/namlya'
import { ChevronLeft } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { PostResourceFormValues } from '@/types/schemas/post-resource-schema'
import { memberResponsible } from '../../create/data'
import type { AttachedImage } from '@/components/ImageDropzone'
import { ResourceOfferForm, toCreateResourcePayloadFromForm } from '../../resource-offer-form'

function toFormDefaults(offer: NamlyaOffer): PostResourceFormValues {
  const price = offer.shahamhamValue ?? 0
  const pricingType: 'paid' | 'free' = price > 0 ? 'paid' : 'free'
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
    from: '',
    to: '',
    cashDeposit: false,
    depositValue: undefined,
    supervisedUse: false,
    supervisor: memberResponsible[0]?.value ?? '',
    supervisorHours: undefined,
    supervisorRate: 5,
    supervisorPrice: undefined,
  }
}

export function EditOfferForm({ offer, backHref }: { offer: NamlyaOffer; backHref: string }) {
  const t = useTranslations('postResourceNamliya')
  const router = useRouter()

  const onSubmit = async (data: PostResourceFormValues) => {
    try {
      const payload = toCreateResourcePayloadFromForm(data)
      await namlyaApi.update(offer.offerId, {
        ...payload,
        category: 'material_resource',
        tags: data.category
          ? data.category
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : undefined,
      })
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
