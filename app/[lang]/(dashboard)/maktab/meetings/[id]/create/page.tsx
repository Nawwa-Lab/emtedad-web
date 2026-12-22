'use client'

import { RoleRouteGuard } from '@/components/RoleRouteGuard'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { TimePicker } from '@/components/ui/time-picker'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/components/ui/toast'
import { useUser } from '@/contexts/UserContext'
import { Link, useRouter } from '@/i18n/navigation'
import KeyIcon from '@/icons/key.svg'
import LanternIcon from '@/icons/lantern.svg'
import { ChevronLeft } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { use, useState, type FormEvent } from 'react'

const labelClass = 'mb-[9px] block font-body text-[15px] font-bold text-soft'

const fieldClass = 'mb-5'

const iconClass = 'grid h-[34px] w-8 shrink-0 place-items-center overflow-hidden'

const imageClass = 'max-h-full max-w-full object-contain'

export default function CreateNetworkMeetingPage({
  params,
}: PageProps<'/[lang]/maktab/meetings/[id]/create'>) {
  const { id } = use(params)
  const t = useTranslations('announcements.meetingHost')
  const router = useRouter()
  const { user } = useUser()
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [place, setPlace] = useState('')
  const [agenda, setAgenda] = useState('')
  const [capacity, setCapacity] = useState('')
  const organization = user?.org?.legalName ?? ''

  const back = () => router.push(`/maktab/meetings/${id}`)

  const publish = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!title.trim() || !date || !time || !place.trim() || !agenda.trim()) {
      toast.add({ title: t('invalidTitle'), type: 'error' })
      return
    }
    toast.add({ title: t('publishedToast') })
    back()
  }

  return (
    <RoleRouteGuard roles={['org_admin', 'emtedad_admin']}>
      <div className="mx-auto max-w-245">
        <Link
          href="/maktab"
          className="mb-4 inline-flex items-center gap-2.5 font-body text-[15.5px] font-bold text-ink hover:text-red"
        >
          <span className="grid size-9.5 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-surface p-2.25 text-ink shadow-[3px_3px_0] shadow-ink">
            <ChevronLeft className="h-full w-full rtl:rotate-180" strokeWidth={3.2} />
          </span>
          {t('back')}
        </Link>

        <header className="mb-6.5 flex flex-wrap items-end gap-5">
          <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1.14] max-[520px]:text-[40px]">
            {t('title')}
          </h1>
          {organization && (
            <p className="pb-1.5 font-body text-[17px] font-medium text-soft">
              {t('description', { org: organization })}
            </p>
          )}
        </header>

        <section className="mb-5.5 rounded-panel border-3 border-ink bg-surface px-7 py-6.5 shadow-[6px_6px_0] shadow-ink max-[620px]:px-4.5 max-[620px]:py-5.5">
          <h2 className="flex items-center gap-3.25 font-display text-[25px]/[1.25]">
            <span className={iconClass}>
              <Image src={LanternIcon} alt="" className={imageClass} />
            </span>
            {t('publishTitle')}
          </h2>
          <p className="mt-2.25 mb-5 font-body text-[16px]/[1.95] font-medium text-soft">
            {t('publishSub', { org: organization })}
          </p>

          <form onSubmit={publish}>
            <div className={fieldClass}>
              <label className={labelClass} htmlFor="title">
                {t('titleLabel')}
              </label>
              <Input
                id="title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder={t('titlePlaceholder')}
              />
            </div>

            <div className="grid grid-cols-3 gap-4.5 max-[620px]:grid-cols-1">
              <div className={fieldClass}>
                <label className={labelClass} htmlFor="date">
                  {t('dateLabel')}
                </label>
                <DatePicker
                  id="date"
                  value={date}
                  onChange={setDate}
                  placeholder={t('datePlaceholder')}
                />
              </div>
              <div className={fieldClass}>
                <label className={labelClass} htmlFor="time">
                  {t('timeLabel')}
                </label>
                <TimePicker
                  id="time"
                  value={time}
                  onChange={setTime}
                  placeholder={t('timePlaceholder')}
                />
              </div>
              <div className={fieldClass}>
                <label className={labelClass} htmlFor="place">
                  {t('placeLabel')}
                </label>
                <Input
                  id="place"
                  type="text"
                  value={place}
                  onChange={(event) => setPlace(event.target.value)}
                  placeholder={t('placePlaceholder')}
                />
              </div>
            </div>

            <div className={fieldClass}>
              <label className={labelClass} htmlFor="agenda">
                {t('agendaLabel')}
              </label>
              <Textarea
                id="agenda"
                value={agenda}
                onChange={(event) => setAgenda(event.target.value)}
                placeholder={t('agendaPlaceholder')}
                className="min-h-32.5 resize-y"
              />
            </div>

            <div className={fieldClass}>
              <label className={labelClass} htmlFor="capacity">
                {t('capacityLabel')}
              </label>
              <Input
                id="capacity"
                type="text"
                value={capacity}
                onChange={(event) => setCapacity(event.target.value)}
                placeholder={t('capacityPlaceholder')}
              />
            </div>

            <div className="mt-4 flex items-start gap-3.25 rounded-card border-[2.5px] border-dashed border-ink bg-paper px-4.5 py-3.75">
              <span className="grid h-7.5 w-7 shrink-0 place-items-center overflow-hidden">
                <Image src={KeyIcon} alt="" className={imageClass} />
              </span>
              <p className="font-body text-[14.5px]/[1.85] font-semibold text-soft">
                {t.rich('notExchange', {
                  strong: (chunks) => <strong className="text-ink">{chunks}</strong>,
                })}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <Button type="submit" className="font-extrabold">
                {t('publishAction')}
              </Button>
              <Button type="button" variant="outline" effect="flat" onClick={back}>
                {t('backAction')}
              </Button>
            </div>
          </form>
        </section>
      </div>
    </RoleRouteGuard>
  )
}
