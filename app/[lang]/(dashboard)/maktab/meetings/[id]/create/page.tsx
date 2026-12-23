'use client'

import { Form } from '@/components/Form'
import { RoleRouteGuard } from '@/components/RoleRouteGuard'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { TimePicker } from '@/components/ui/time-picker'
import { toast } from '@/components/ui/toast'
import { useUser } from '@/contexts/UserContext'
import { Link, useRouter } from '@/i18n/navigation'
import KeyIcon from '@/icons/key.svg'
import LanternIcon from '@/icons/lantern.svg'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronLeft } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { use } from 'react'
import { z } from 'zod'

const iconClass = 'grid h-[34px] w-8 shrink-0 place-items-center overflow-hidden'

const imageClass = 'max-h-full max-w-full object-contain'

function meetingSchema(t: (key: string) => string) {
  return z.object({
    title: z.string().min(1, t('validation.titleRequired')),
    date: z.string().min(1, t('validation.dateRequired')),
    time: z.string().min(1, t('validation.timeRequired')),
    place: z.string().min(1, t('validation.placeRequired')),
    agenda: z.string().min(1, t('validation.agendaRequired')),
    capacity: z.string(),
  })
}

export default function CreateNetworkMeetingPage({
  params,
}: PageProps<'/[lang]/maktab/meetings/[id]/create'>) {
  const { id } = use(params)
  const t = useTranslations('announcements.meetingHost')
  const router = useRouter()
  const { user } = useUser()
  const organization = user?.org?.legalName ?? ''

  const back = () => router.push(`/maktab/meetings/${id}`)

  const publish = (_data: z.infer<ReturnType<typeof meetingSchema>>) => {
    console.log(_data)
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

          <Form
            resolver={zodResolver(meetingSchema(t))}
            defaultValues={{ title: '', date: '', time: '', place: '', agenda: '', capacity: '' }}
            onSubmit={publish}
          >
            <Form.Control name="title" label={t('titleLabel')}>
              {(field) => <Input {...field} type="text" placeholder={t('titlePlaceholder')} />}
            </Form.Control>

            <div className="grid grid-cols-3 gap-4.5 max-[620px]:grid-cols-1">
              <Form.Control name="date" label={t('dateLabel')}>
                {(field) => (
                  <DatePicker
                    id="date"
                    value={field.value}
                    onChange={field.onChange}
                    placeholder={t('datePlaceholder')}
                  />
                )}
              </Form.Control>
              <Form.Control name="time" label={t('timeLabel')}>
                {(field) => (
                  <TimePicker
                    id="time"
                    value={field.value}
                    onChange={field.onChange}
                    placeholder={t('timePlaceholder')}
                  />
                )}
              </Form.Control>
              <Form.Control name="place" label={t('placeLabel')}>
                {(field) => <Input {...field} type="text" placeholder={t('placePlaceholder')} />}
              </Form.Control>
            </div>

            <Form.Control name="agenda" label={t('agendaLabel')}>
              {(field) => (
                <Textarea
                  {...field}
                  placeholder={t('agendaPlaceholder')}
                  className="min-h-32.5 resize-y"
                />
              )}
            </Form.Control>

            <Form.Control name="capacity" label={t('capacityLabel')}>
              {(field) => <Input {...field} type="text" placeholder={t('capacityPlaceholder')} />}
            </Form.Control>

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
          </Form>
        </section>
      </div>
    </RoleRouteGuard>
  )
}
