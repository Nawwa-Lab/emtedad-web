import { toMyAskCard, type MyAskCardLabels } from '@/services/khalli'
import { khalliServerApi } from '@/services/khalli/server'
import { getLocale, getTranslations } from 'next-intl/server'
import { MyAsksWrapper } from './wrapper'

export default async function MyAsksPage() {
  const [locale, tGlobal, tCard, tAskCard, page] = await Promise.all([
    getLocale(),
    getTranslations('global'),
    getTranslations('khalliOfferCard'),
    getTranslations('myAskCard'),
    khalliServerApi.myAsks({ limit: 50 }),
  ])

  const currency = tGlobal('currency')
  const labels: MyAskCardLabels = {
    value: tCard('value'),
    market: tCard('market'),
    close: tCard('close'),
    free: tCard('free'),
    defaultCategory: tCard('defaultCategory'),
    pending: tAskCard('pending'),
    inProgress: tAskCard('inProgress'),
    completed: tAskCard('completed'),
    durationUnits: {
      hours: tGlobal('durationUnits.hours'),
      days: tGlobal('durationUnits.days'),
      sessions: tGlobal('durationUnits.sessions'),
    },
  }

  const orgAsks = page.data.items.map((a) => toMyAskCard(a, locale, currency, labels, true))
  const communityAsks = page.data.items.map((a) => toMyAskCard(a, locale, currency, labels, false))

  return <MyAsksWrapper orgAsks={orgAsks} communityAsks={communityAsks} />
}
