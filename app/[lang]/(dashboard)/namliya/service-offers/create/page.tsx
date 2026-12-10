'use client'
import { Card, CardTitle } from '@/components/ui/card'
import { Link, useRouter } from '@/i18n/navigation'
import type { PostServiceFormValues } from '@/types/schemas/post-service-schema'
import { useLocale, useTranslations } from 'next-intl'
import { memberResponsible, limitInfo, type Locale } from './data'
import { namlyaApi } from '@/services/namlya'
import { useUser } from '@/contexts/UserContext'
import { ChevronLeft } from 'lucide-react'
import KeyIcon from '@/icons/key.svg'
import Image from 'next/image'
import { Progress } from '@/components/ui/progress'
import { ServiceOfferForm, toCreateOfferPayloadFromForm } from '../service-offer-form'

export default function PostServicePage() {
  const t = useTranslations('postServiceNamliya')
  const locale = useLocale() as Locale
  const router = useRouter()
  const { user } = useUser()
  const isWorker = user?.role === 'team_worker'

  const defaultValues: PostServiceFormValues = {
    title: '',
    description: '',
    category: '',
    pricingType: 'paid' as const,
    serviceHours: '7',
    hourlyRate: 5,
    price: 35,
    duration: 'any' as const,
    specificDuration: '',
    durationUnit: 'Hours',
    from: '',
    to: '',
    member: memberResponsible[0].value,
  }

  const onSubmit = async (data: PostServiceFormValues) => {
    const payload = {
      ...toCreateOfferPayloadFromForm(data),
      category: 'human_service' as const,
      marketplaceType: 'namlya' as const,
      tags: data.category
        ? data.category
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined,
    }

    if (isWorker) {
      const draft = await namlyaApi.createDraft({
        ...payload,
        assignedWorkerId: user.uuid,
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
        href="/namliya/service-offers"
        className="inline-flex items-center gap-2.5 font-bold text-[15.5px] mb-4 text-ink font-body hover:text-red"
      >
        <span className="size-9.5 shrink-0 rounded-full border-[2.5px] border-ink bg-surface shadow-[3px_3px_0] shadow-ink grid place-items-center p-2.25 text-ink">
          <ChevronLeft className="w-full h-full rtl:rotate-180" />
        </span>
        <span className="hover:text-red">{t('backToNamliya')}</span>
      </Link>
      <div className="flex items-end gap-5 mb-2">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)] leading-none">
          {t('pageTitle')}
        </h1>
        <p className="font-medium font-body text-[17px] text-soft pb-2.5">{t('pageDesc')}</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6 items-start">
        <ServiceOfferForm defaultValues={defaultValues} onSubmit={onSubmit} />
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
      </div>
    </>
  )
}
