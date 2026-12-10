'use client'
import { Card, CardTitle } from '@/components/ui/card'
import { Link, useRouter } from '@/i18n/navigation'
import { namlyaApi, type NamlyaDraftDetailResponse } from '@/services/namlya'
import { ChevronLeft } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import type { PostServiceFormValues } from '@/types/schemas/post-service-schema'
import type { PostResourceFormValues } from '@/types/schemas/post-resource-schema'
import { memberResponsible, limitInfo, type Locale } from '../../../service-offers/create/data'
import { memberResponsible as resourceMembers } from '../../../resource-offers/create/data'
import {
  ServiceOfferForm,
  toCreateOfferPayloadFromForm,
} from '../../../service-offers/service-offer-form'
import {
  ResourceOfferForm,
  toCreateResourcePayloadFromForm,
} from '../../../resource-offers/resource-offer-form'
import { Progress } from '@/components/ui/progress'
import KeyIcon from '@/icons/key.svg'
import type { AttachedImage } from '@/components/ImageDropzone'

function toServiceFormDefaults(draft: NamlyaDraftDetailResponse): PostServiceFormValues {
  const price = draft.shahamhamValue ?? 0
  const pricingType: 'paid' | 'free' = price > 0 ? 'paid' : 'free'
  const serviceHours = pricingType === 'paid' ? String(price) : ''
  const hourlyRate = pricingType === 'paid' ? 1 : undefined
  const unit = (draft.durationUnit ?? 'hours').toLowerCase()
  const durationUnit = unit === 'days' ? 'Days' : unit === 'sessions' ? 'Sessions' : 'Hours'

  return {
    title: draft.title,
    description: draft.description ?? '',
    category: draft.tags[0]?.name ?? '',
    pricingType,
    serviceHours,
    hourlyRate,
    price,
    duration: draft.duration != null ? ('specific' as const) : ('any' as const),
    specificDuration: draft.duration != null ? String(draft.duration) : '',
    durationUnit,
    from: '',
    to: '',
    member: memberResponsible[0].value,
  }
}

function toResourceFormDefaults(draft: NamlyaDraftDetailResponse): PostResourceFormValues {
  const price = draft.shahamhamValue ?? 0
  const pricingType: 'paid' | 'free' = price > 0 ? 'paid' : 'free'
  const unit = (draft.durationUnit ?? 'days').toLowerCase()
  const durationUnit: 'days' | 'hours' = unit === 'hours' ? 'hours' : 'days'

  const images: AttachedImage[] = draft.images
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
    title: draft.title,
    description: draft.description ?? '',
    category: draft.tags[0]?.name ?? '',
    pricingType,
    price: pricingType === 'paid' ? price : 0,
    duration: draft.duration != null ? ('specific' as const) : ('any' as const),
    specificDuration: draft.duration != null ? String(draft.duration) : '',
    durationUnit,
    from: '',
    to: '',
    cashDeposit: false,
    depositValue: undefined,
    supervisedUse: false,
    supervisor: resourceMembers[0]?.value ?? '',
    supervisorHours: undefined,
    supervisorRate: 5,
    supervisorPrice: undefined,
  }
}

function BackLink({ label }: { label: string }) {
  return (
    <Link
      href="/namliya/drafts"
      className="inline-flex items-center gap-2.5 font-bold text-[15.5px] mb-4 text-ink font-body hover:text-red"
    >
      <span className="size-9.5 shrink-0 rounded-full border-[2.5px] border-ink bg-surface shadow-[3px_3px_0] shadow-ink grid place-items-center p-2.25 text-ink">
        <ChevronLeft className="w-full h-full rtl:rotate-180" />
      </span>
      <span className="hover:text-red">{label}</span>
    </Link>
  )
}

function Sidebar({ t, locale }: { t: ReturnType<typeof useTranslations>; locale: Locale }) {
  return (
    <aside>
      <Card className="py-7 px-7.5 mb-5.5 bg-surface">
        <CardTitle className="text-[22px] font-display leading-[1.2] flex items-center gap-3.25">
          {t('limitsTitle')}
        </CardTitle>
        <div className="flex justify-between gap-3 py-3 px-0 border-b-[2.5px] border-dashed border-soft text-[15.5px]">
          <span className="font-semibold text-soft">{t('user')}</span>
          <span className="font-bold">—</span>
        </div>
        <Progress value={65} className="mt-3.5" />
        <p className="font-medium font-body text-[14.5px] text-soft leading-[1.85] mt-3">
          {limitInfo[locale]}
        </p>
      </Card>
      <Card className="bg-gold py-5 px-6 mt-5.5 flex items-center gap-4">
        <Image src={KeyIcon} alt="" width={42} height={46} />
        <div className="font-semibold font-body text-[16px] leading-[1.9] flex-1 min-w-50">
          <b className="font-display text-[18px]">{t('cardInfo')}</b>
          <p>{t('cardDesc')}</p>
        </div>
      </Card>
    </aside>
  )
}

export function EditDraftServiceForm({ draft }: { draft: NamlyaDraftDetailResponse }) {
  const t = useTranslations('postServiceNamliya')
  const tDrafts = useTranslations('namliyaDrafts')
  const locale = useLocale() as Locale
  const router = useRouter()

  const onSubmit = async (data: PostServiceFormValues) => {
    const payload = toCreateOfferPayloadFromForm(data)
    await namlyaApi.updateDraft(draft.draftId, {
      ...payload,
      category: 'human_service',
      tags: data.category
        ? data.category
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined,
    })
    router.refresh()
    router.push('/namliya/drafts')
  }

  return (
    <>
      <BackLink label={tDrafts('backToDrafts')} />
      <div className="flex items-end gap-5 mb-2">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)] leading-none">
          {t('editPageTitle')}
        </h1>
        <p className="font-medium font-body text-[17px] text-soft pb-2.5">{t('editPageDesc')}</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6 items-start">
        <ServiceOfferForm
          defaultValues={toServiceFormDefaults(draft)}
          onSubmit={onSubmit}
          submitLabel={t('editSubmit')}
        />
        <Sidebar t={t} locale={locale} />
      </div>
    </>
  )
}

export function EditDraftResourceForm({ draft }: { draft: NamlyaDraftDetailResponse }) {
  const t = useTranslations('postResourceNamliya')
  const tDrafts = useTranslations('namliyaDrafts')
  const router = useRouter()

  const onSubmit = async (data: PostResourceFormValues) => {
    const payload = toCreateResourcePayloadFromForm(data)
    await namlyaApi.updateDraft(draft.draftId, {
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
    router.push('/namliya/drafts')
  }

  return (
    <>
      <BackLink label={tDrafts('backToDrafts')} />
      <div className="flex items-end gap-5 mb-6 flex-wrap">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)] leading-none font-normal">
          {t('editPageTitle')}
        </h1>
        <p className="font-medium font-body text-[17px] text-soft pb-2.5">{t('editPageDesc')}</p>
      </div>

      <ResourceOfferForm
        defaultValues={toResourceFormDefaults(draft)}
        onSubmit={onSubmit}
        submitLabel={t('editSubmit')}
        isEdit
      />
    </>
  )
}
