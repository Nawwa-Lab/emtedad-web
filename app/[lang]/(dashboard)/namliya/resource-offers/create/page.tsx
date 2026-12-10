'use client'
import { Link, useRouter } from '@/i18n/navigation'
import { namlyaApi } from '@/services/namlya'
import { useUser } from '@/contexts/UserContext'
import { ChevronLeft } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { PostResourceFormValues } from '@/types/schemas/post-resource-schema'
import { memberResponsible } from './data'
import { ResourceOfferForm, toCreateResourcePayloadFromForm } from '../resource-offer-form'

export default function PostResourcePage() {
  const t = useTranslations('postResourceNamliya')
  const router = useRouter()
  const { user } = useUser()
  const isWorker = user?.role === 'team_worker'

  const defaultValues: PostResourceFormValues = {
    images: [],
    title: '',
    description: '',
    category: '',
    pricingType: 'paid',
    price: undefined,
    duration: 'any',
    specificDuration: '',
    durationUnit: 'days',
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

  const onSubmit = async (data: PostResourceFormValues) => {
    const payload = {
      ...toCreateResourcePayloadFromForm(data),
      category: 'material_resource' as const,
      marketplaceType: 'namlya' as const,
      tags: data.category
        ? data.category
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined,
    }

    if (isWorker) {
      const hours = data.supervisorHours ?? 1
      const hourlyRate = data.supervisorRate ?? 1
      const draft = await namlyaApi.createDraft({
        ...payload,
        assignedWorkerId: user.uuid,
        supervision: { hours, hourlyRate },
      })
      await namlyaApi.submitDraft(draft.draftId)
      router.push('/namliya/drafts')
    } else {
      await namlyaApi.create(payload)
      router.push('/namliya/my-offers')
    }
  }

  return (
    <>
      <Link
        href="/namliya/resource-offers"
        className="inline-flex items-center gap-2.5 font-bold text-[15.5px] mb-4 text-ink font-body hover:text-red"
      >
        <span className="size-9.5 shrink-0 rounded-full border-[2.5px] border-ink bg-surface shadow-[3px_3px_0] shadow-ink grid place-items-center p-2.25 text-ink">
          <ChevronLeft className="w-full h-full rtl:rotate-180" />
        </span>
        <span>{t('backToNamliya')}</span>
      </Link>
      <div className="flex items-end gap-5 mb-6 flex-wrap">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)] leading-none font-normal">
          {t('header')}
        </h1>
        <p className="font-medium font-body text-[17px] text-soft pb-2.5">{t('desc')}</p>
      </div>

      <ResourceOfferForm defaultValues={defaultValues} onSubmit={onSubmit} />
    </>
  )
}
