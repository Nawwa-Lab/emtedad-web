import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { getDictionary } from '@/i18n/dictionary/get-dictionary'
import { Link } from '@/i18n/navigation'
import { toDraftDetailView } from '@/services/namlya'
import { namlyaServerApi } from '@/services/namlya/server'
import { ChevronLeft } from 'lucide-react'
import { getLocale, getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

export default async function DraftDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, t, locale, dict] = await Promise.all([
    params,
    getTranslations('namliyaDrafts'),
    getLocale(),
    getDictionary(),
  ])
  const durationUnitLabels = dict.global.durationUnits

  let draft
  try {
    draft = await namlyaServerApi.draftDetail(id)
  } catch {
    notFound()
  }

  const view = toDraftDetailView(draft, locale, durationUnitLabels)
  const isResource = draft.category === 'material_resource'
  const catColor = isResource ? 'bg-gold text-ink' : 'bg-blue text-surface'

  return (
    <>
      <Link
        href="/namliya/drafts"
        className="inline-flex items-center gap-2.5 font-bold text-[15.5px] mb-4 text-ink font-body"
      >
        <span className="size-9.5 shrink-0 rounded-full border-[2.5px] border-ink bg-surface shadow-[3px_3px_0] shadow-ink grid place-items-center p-2.25 text-ink">
          <ChevronLeft className="w-full h-full rtl:rotate-180" />
        </span>
        <span className="hover:text-red">{t('backToDrafts')}</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start pb-36 lg:pb-0">
        <Card className="p-4 sm:p-7 bg-surface border-[3px] border-ink rounded-panel col-span-full lg:col-span-2">
          <div className="flex items-center gap-3.25 flex-wrap mb-3.5">
            <Badge effect="flat" className={catColor}>
              {view.kindLabel}
            </Badge>
            <Badge color="surface" effect="flat" className="border-ink border-dashed text-soft">
              {view.category}
            </Badge>
          </div>
          <CardTitle>{view.title}</CardTitle>
          <CardDescription className="mt-3">{view.description}</CardDescription>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-5.5">
            <Card
              effect="flat"
              className="bg-gold border-[2.5px] border-ink rounded-2xl py-4 px-4.5"
            >
              <CardTitle className="block font-bold font-display text-[13px] text-soft">
                {view.cards.firstCard.title}
              </CardTitle>
              <div className="font-extrabold font-display text-[23px] mt-1.25 leading-[1.3]">
                {view.cards.firstCard.price}
                <span className="ms-0.75">{view.cards.firstCard.currency}</span>
              </div>
            </Card>
            {view.cards.restCards.map((card, index) => (
              <Card
                effect="flat"
                className="bg-paper border-[2.5px] border-ink rounded-2xl py-4 px-4.5"
                key={index}
              >
                <CardTitle className="block font-bold font-display text-[13px] text-soft">
                  {card.header}
                </CardTitle>
                <div className="font-extrabold font-display text-[23px] mt-1.25 leading-[1.3]">
                  {card.description}
                </div>
              </Card>
            ))}
          </CardContent>
          {view.data.length > 0 && (
            <div className="mt-6">
              <h3 className="font-display text-[22px] text-red mb-2">{view.info}</h3>
              <ul className="space-y-1.5">
                {view.data.map((item) => (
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

        <aside className="w-full lg:col-span-1">
          <Card className="bg-red text-surface py-6 px-6.5 mb-5.5 text-center">
            <CardTitle className="text-[15px] font-bold text-white font-display mb-1.5">
              {view.cards.firstCard.title}
            </CardTitle>
            <CardContent>
              <div className="font-extrabold font-display text-[62px] mt-1 leading-[1.05]">
                {view.cards.firstCard.price}
                <span className="ms-1.5 text-[22px] text-gold">
                  {view.cards.firstCard.currency}
                </span>
              </div>
            </CardContent>
          </Card>

          {view.rejectionReason && (
            <Card className="bg-red/10 border-red border-[2.5px] py-5 px-6 mb-5.5">
              <h3 className="font-display text-[18px] text-red mb-1">{t('rejectionReason')}</h3>
              <p className="font-medium font-body text-[16px] text-soft leading-[1.9]">
                {view.rejectionReason}
              </p>
            </Card>
          )}
        </aside>
      </div>
    </>
  )
}
