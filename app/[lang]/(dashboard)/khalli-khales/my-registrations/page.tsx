import { toRegistrationCard, type RegistrationCardLabels } from '@/services/khalli'
import { khalliServerApi } from '@/services/khalli/server'
import { getLocale, getTranslations } from 'next-intl/server'
import { MyRegistrationsView } from './view'

export default async function MyRegistrationsPage() {
  const [locale, tGlobal, tCard, tReg, page] = await Promise.all([
    getLocale(),
    getTranslations('global'),
    getTranslations('khalliOfferCard'),
    getTranslations('registrationCard'),
    khalliServerApi.registrations({ limit: 50 }),
  ])

  const currency = tGlobal('currency')
  const labels: RegistrationCardLabels = {
    value: tCard('value'),
    market: tCard('market'),
    close: tCard('close'),
    free: tCard('free'),
    defaultCategory: tCard('defaultCategory'),
    date: tReg('date'),
    viewActivity: tReg('viewActivity'),
    durationUnits: {
      hours: tGlobal('durationUnits.hours'),
      days: tGlobal('durationUnits.days'),
      sessions: tGlobal('durationUnits.sessions'),
    },
  }

  const registrations = page.data.items.map((r) => toRegistrationCard(r, locale, currency, labels))

  return <MyRegistrationsView registrations={registrations} />
}
