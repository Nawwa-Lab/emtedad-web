import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Link } from '@/i18n/navigation'
import { toResourceDetailView } from '@/services/namlya'
import { ResourceGallery } from './gallery'
import { ChevronLeft } from 'lucide-react'
import { ProviderRequestCard } from '@/components/ProviderRequestCard'
import Image from 'next/image'
import hand from '@/icons/hand.svg'
import { getTranslations, getLocale } from 'next-intl/server'
import { getDictionary } from '@/i18n/dictionary/get-dictionary'
import { namlyaServerApi } from '@/services/namlya/server'
import { notFound } from 'next/navigation'

export default async function ResourceOfferPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const t = await getTranslations('namliyaResource')
  const locale = await getLocale()
  const dict = await getDictionary()
  const durationUnitLabels = dict.global.durationUnits

  let detail
  try {
    detail = await namlyaServerApi.detail(id)
  } catch {
    notFound()
  }
  const namliyaResource = toResourceDetailView(detail.data, locale, durationUnitLabels)

  return (
    <>
      <Link
        href="/namliya/resource-offers"
        className="inline-flex items-center gap-2.5 font-bold text-[15.5px] mb-4 text-ink font-body"
      >
        <span className="size-9.5 shrink-0 rounded-full border-[2.5px] border-ink bg-surface shadow-[3px_3px_0] shadow-ink grid place-items-center p-2.25 text-ink">
          <ChevronLeft className="w-full h-full rtl:rotate-180" />
        </span>
        <span className="hover:text-red">{t('backToNamliya')}</span>
      </Link>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start pb-36 lg:pb-0">
        <div className="col-span-full lg:col-span-2 space-y-6">
          <div>
            <ResourceGallery
              images={namliyaResource.images}
              photoLabel={t('resourcePhoto')}
              fromLabel={t('from')}
            />
          </div>

          <Card className="p-4 sm:p-7 bg-surface border-[3px] border-ink rounded-panel">
            <div className="flex items-center gap-3.25 flex-wrap mb-3.5">
              <span>{namliyaResource.category}</span>
              <Badge color="surface" effect="flat" className="border-ink border-dashed text-soft">
                {namliyaResource.resource}
              </Badge>
            </div>
            <CardTitle>{namliyaResource.title}</CardTitle>
            <CardDescription className="mt-3">{namliyaResource.description}</CardDescription>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-5.5">
              <Card
                effect="flat"
                className="bg-gold border-[2.5px] border-ink rounded-2xl py-4 px-4.5"
              >
                <CardTitle className=" block font-bold font-body text-[13px] text-soft">
                  {namliyaResource.cards.firstCard.title}
                </CardTitle>
                <div className="font-extrabold font-display text-[23px] mt-1.25 leading-[1.3]">
                  {namliyaResource.cards.firstCard.price}
                  <span className="ms-0.75">{namliyaResource.cards.firstCard.currency}</span>
                </div>
              </Card>
              {namliyaResource.cards.restCards.map((card, index) => (
                <Card
                  effect="flat"
                  className="bg-paper border-[2.5px] border-ink rounded-2xl py-4 px-4.5 "
                  key={index}
                >
                  <CardTitle className=" block font-bold font-body text-[13px] text-soft">
                    {card.header}
                  </CardTitle>
                  <div className="font-extrabold font-display text-[23px] mt-1.25 leading-[1.3]">
                    {card.description}
                  </div>
                </Card>
              ))}
            </CardContent>
            {namliyaResource.data.length > 0 && (
              <div className="mt-6">
                <h3 className="font-display text-[22px] text-red mb-2">{namliyaResource.info}</h3>
                <ul className="space-y-1.5">
                  {namliyaResource.data.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 font-medium font-body text-[16px] text-soft leading-[1.95]"
                    >
                      <span className="size-2.5 shrink-0 rounded-full border-2 border-ink bg-gold" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
        </div>

        <aside className="w-full lg:col-span-1">
          <div className="mb-5.5">
            <Card className="bg-red text-surface py-6 px-6.5 mb-5.5 text-center">
              <CardTitle className="text-[15px] font-bold text-white font-body">
                {t('valueLabel')}
              </CardTitle>
              <CardContent>
                <div className="font-extrabold font-display text-[62px] mt-1 leading-[1.05]">
                  {namliyaResource.cards.firstCard.price}
                  <span className="ms-1.5 text-[22px] text-gold ">
                    {namliyaResource.cards.firstCard.currency}
                  </span>
                </div>
                <p className="font-semibold text-[12.5px] leading-[1.6] mt-1.25">{t('taxNote')}</p>
                <p className="font-semibold text-[14.5px] leading-[1.8] mt-2">{t('paymentNote')}</p>
              </CardContent>
            </Card>
          </div>
          {namliyaResource.provider && (
            <ProviderRequestCard
              provider={{
                name: namliyaResource.provider.name,
                profileHref: `/organization/${namliyaResource.provider.id}`,
                profileLabel: t('profileLabel'),
              }}
              satisfaction={{
                title: t('satisfactionIndex'),
                subtitle: '',
              }}
              rating={detail.data.rating}
              assignedWorkerRating={detail.data.assignedWorkerRating}
              member={
                namliyaResource.assignedWorker
                  ? {
                      name: namliyaResource.assignedWorker.name,
                      href: `/member/${namliyaResource.assignedWorker.id}`,
                      role: namliyaResource.assignedWorker.role ?? '',
                    }
                  : undefined
              }
              request={{ label: t('requestLink'), href: '/request' }}
              save={{
                label: t('saveToFavorites'),
                savedLabel: t('savedToFavorites'),
                offerId: detail.data.offerId,
                initialSaved: detail.data.saved,
              }}
            />
          )}
          <Card className="py-7 px-7.5 mb-5.5 mt-5">
            <h2 className="font-display text-[22px] flex items-center gap-2.75">
              <Image src={hand} alt="hand" width={32} height={32} />
              {t('securityDeposit')}
            </h2>
            <p className="font-medium text-[16px] font-body text-soft leading-[1.95] mt-2.5">
              {t('securityDepositNote')}
            </p>
          </Card>
        </aside>
      </div>
    </>
  )
}
