'use client'

import { useUser } from '@/contexts/UserContext'
import { Link } from '@/i18n/navigation'
import CirclesIcon from '@/icons/circles.svg'
import HandIcon from '@/icons/hand.svg'
import PlantIcon from '@/icons/plant.svg'
import StarIcon from '@/icons/star.svg'
import TargetIcon from '@/icons/target.svg'
import WaveIcon from '@/icons/wave.svg'
import { formatNumber } from '@/lib/utils'
import { workspaceApi } from '@/services/workspace/api'
import type { OfficeSummary } from '@/services/workspace/types'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'
import { workerFavourites, workerMessages, workerNotifications, workerReviews } from './worker-data'

type TabKey = 'bal' | 'messages' | 'notif' | 'rev' | 'fav'

const tabClass =
  'inline-flex rounded-full border-[2.5px] border-ink px-[18px] py-[9px] font-display text-[17px]/[1] text-ink no-underline transition-[background-color] duration-[120ms] cursor-pointer'
const statBase =
  'flex flex-col items-center gap-1.5 rounded-panel border-3 border-ink bg-surface p-5 text-center shadow-[4px_4px_0] shadow-ink'

export function WorkerOffice() {
  const t = useTranslations('maktabWorker')
  const locale = useLocale()
  const { user } = useUser()
  const [activeTab, setActiveTab] = useState<TabKey>('bal')
  const [office, setOffice] = useState<OfficeSummary | null>(null)
  const number = (value: number) => formatNumber(value, { locale })
  const org = user?.org?.legalName ?? ''

  const loadOffice = useCallback(async () => {
    try {
      const res = await workspaceApi.getOffice('worker')
      setOffice(res.data)
    } catch {
      // fall through — UI renders zero values
    }
  }, [])

  useEffect(() => {
    ;(async () => {
      await loadOffice()
    })()
  }, [loadOffice])

  const bal = {
    personal: Number(office?.balance?.spendableAmount ?? 0),
    monthly: Number(office?.balance?.monthlyAllowance ?? 0),
    remaining: Number(office?.balance?.availableCredit ?? 0),
    monthlySpent: Number(office?.balance?.monthlyEarnings ?? 0),
    reserved: Number(office?.balance?.reservedAmount ?? 0),
    operationsCount: office?.exchange?.operations ?? 0,
    draftsCount: office?.marketplace?.drafts ?? 0,
  }

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: 'bal', label: t('tabs.balances') },
    { key: 'messages', label: t('tabs.messages') },
    { key: 'notif', label: t('tabs.notifications') },
    { key: 'rev', label: t('tabs.reviews') },
    { key: 'fav', label: t('tabs.favourites') },
  ]

  return (
    <div className="-mx-1.5 -mt-0.5 -mb-3">
      <header className="mb-2">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1] max-[520px]:text-[40px]">
          {t('title')}
        </h1>
        <p className="mt-1 font-body text-[17px] font-medium text-soft">
          {t('subtitle', { name: [user?.first, user?.last].filter(Boolean).join(' '), org })}
        </p>
      </header>

      <nav aria-label={t('tabsLabel')} className="mt-5 mb-7 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              tabClass,
              activeTab === tab.key ? 'bg-ink text-surface' : 'bg-surface hover:bg-gold',
            )}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === 'bal' && (
        <div>
          <div className="grid grid-cols-2 gap-3.5 min-[640px]:grid-cols-4">
            <div className={cn(statBase, 'col-span-2 min-[640px]:col-span-1 bg-gold')}>
              <span className="size-10">
                <Image src={PlantIcon} alt="" className="size-full" />
              </span>
              <span className="font-display text-[40px]/[1] tabular-nums">
                {number(bal.personal)}
              </span>
              <span className="font-body text-[14px] font-bold">{t('bal.personal')}</span>
              <span className="font-body text-[12px] text-soft">{t('bal.personalNote')}</span>
            </div>
            <div className={statBase}>
              <span className="size-9">
                <Image src={CirclesIcon} alt="" className="size-full" />
              </span>
              <span className="font-display text-[32px]/[1] tabular-nums">
                {number(bal.monthly)}
              </span>
              <span className="font-body text-[14px] font-bold">{t('bal.monthly')}</span>
              <span className="font-body text-[12px] text-soft">{t('bal.monthlyNote')}</span>
            </div>
            <div className={statBase}>
              <span className="size-9">
                <Image src={WaveIcon} alt="" className="size-full" />
              </span>
              <span className="font-display text-[32px]/[1] tabular-nums">
                {number(bal.remaining)}
              </span>
              <span className="font-body text-[14px] font-bold">{t('bal.remaining')}</span>
              <span className="font-body text-[12px] text-soft">
                {t('bal.remainingNote', { spent: number(bal.monthlySpent) })}
              </span>
            </div>
            <div className={statBase}>
              <span className="size-9">
                <Image src={HandIcon} alt="" className="size-full" />
              </span>
              <span className="font-display text-[32px]/[1] tabular-nums">
                {number(bal.reserved)}
              </span>
              <span className="font-body text-[14px] font-bold">{t('bal.reserved')}</span>
              <span className="font-body text-[12px] text-soft">{t('bal.reservedNote')}</span>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-4 rounded-panel border-3 border-ink bg-gold px-5 py-4 shadow-[4px_4px_0] shadow-ink">
            <span className="size-10 shrink-0">
              <Image src={PlantIcon} alt="" className="size-full" />
            </span>
            <p className="font-body text-[15px]/[1.8] font-semibold">
              <b className="font-display text-[17px]">{t('bal.earnTitle')}</b> {t('bal.earnBody')}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 min-[520px]:grid-cols-3">
            <Link
              href="/maktab/operations"
              className="flex flex-col gap-2 rounded-panel border-3 border-ink bg-surface p-5 no-underline shadow-[4px_4px_0] shadow-ink transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[6px_8px_0]"
            >
              <span className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-full bg-red font-display text-[16px] text-surface">
                  {number(bal.operationsCount)}
                </span>
                <span className="size-8">
                  <Image src={TargetIcon} alt="" className="size-full" />
                </span>
              </span>
              <b className="font-display text-[20px]">{t('quick.operations')}</b>
              <p className="font-body text-[13px] text-soft">{t('quick.operationsDesc')}</p>
            </Link>
            <Link
              href="/maktab/drafts"
              className="flex flex-col gap-2 rounded-panel border-3 border-ink bg-surface p-5 no-underline shadow-[4px_4px_0] shadow-ink transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[6px_8px_0]"
            >
              <span className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-full bg-ink font-display text-[16px] text-surface">
                  {number(bal.draftsCount)}
                </span>
                <span className="size-8">
                  <Image src={HandIcon} alt="" className="size-full" />
                </span>
              </span>
              <b className="font-display text-[20px]">{t('quick.drafts')}</b>
              <p className="font-body text-[13px] text-soft">{t('quick.draftsDesc')}</p>
            </Link>
            <Link
              href="/maktab/my-asks"
              className="flex flex-col gap-2 rounded-panel border-3 border-ink bg-surface p-5 no-underline shadow-[4px_4px_0] shadow-ink transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[6px_8px_0]"
            >
              <span className="size-8">
                <Image src={StarIcon} alt="" className="size-full" />
              </span>
              <b className="font-display text-[20px]">{t('quick.myAsks')}</b>
              <p className="font-body text-[13px] text-soft">{t('quick.myAsksDesc')}</p>
            </Link>
          </div>
        </div>
      )}

      {activeTab === 'messages' && (
        <div>
          <div className="mb-4 flex items-center gap-3 rounded-panel border-3 border-ink bg-paper px-5 py-3.5 shadow-[4px_4px_0] shadow-ink">
            <span className="size-8 shrink-0">
              <Image src={StarIcon} alt="" className="size-full" />
            </span>
            <p className="font-body text-[14px] font-semibold text-soft">{t('messages.ownNote')}</p>
          </div>
          {workerMessages.map((msg) => (
            <Link
              key={msg.id}
              href="/maktab/messages/1"
              className="flex items-center gap-3.5 border-b-[2.5px] border-dashed border-ink/25 py-3.5 no-underline last:border-0"
            >
              <span className="grid size-[36px] shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-paper font-display text-[15px]/[1]">
                {msg.initial}
              </span>
              <div className="min-w-0 flex-1">
                <b className="font-body text-[15px] font-bold">{msg.sender}</b>
                <p className="truncate font-body text-[13px] text-soft">{msg.preview}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                {msg.unread > 0 && (
                  <span className="grid size-[22px] place-items-center rounded-full bg-red font-display text-[12px] text-surface">
                    {number(msg.unread)}
                  </span>
                )}
                <span className="font-body text-[12px] text-soft">{msg.time}</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {activeTab === 'notif' && (
        <div className="flex flex-col gap-4">
          {workerNotifications.map((notif) => (
            <div key={notif.id} className="flex items-start gap-3.5">
              <span className="size-10 shrink-0">
                <Image
                  src={
                    notif.icon === 'target'
                      ? TargetIcon
                      : notif.icon === 'hand'
                        ? HandIcon
                        : notif.icon === 'plant'
                          ? PlantIcon
                          : WaveIcon
                  }
                  alt=""
                  className="size-full"
                />
              </span>
              <div>
                <b className="font-body text-[15px] font-bold">{notif.title}</b>
                <p className="font-body text-[13px] text-soft">{notif.body}</p>
                <span className="font-body text-[12px] text-soft">{notif.time}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'rev' && (
        <div>
          <div className="mb-5 grid grid-cols-2 gap-3.5">
            {workerReviews.seals.map((seal) => (
              <div key={seal.label} className={cn(statBase, 'gap-2')}>
                <span className="font-body text-[13px] font-bold text-soft">{seal.label}</span>
                <span className="font-display text-[36px]/[1]">{seal.value}</span>
                <span className="size-10">
                  <Image
                    src={seal.icon === 'plant' ? PlantIcon : StarIcon}
                    alt=""
                    className="size-full"
                  />
                </span>
              </div>
            ))}
          </div>
          {workerReviews.items.map((review) => (
            <div
              key={review.id}
              className="flex items-start gap-3.5 border-b-[2.5px] border-dashed border-ink/25 py-3.5 last:border-0"
            >
              <span className="size-10 shrink-0">
                <Image src={HandIcon} alt="" className="size-full" />
              </span>
              <div>
                <b className="font-body text-[15px] font-bold">{review.org}</b>
                <p className="font-body text-[13px] text-soft">{review.text}</p>
                <span className="font-body text-[12px] text-soft">{review.date}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'fav' && (
        <div>
          <div className="mb-4 flex items-center gap-3 rounded-panel border-3 border-ink bg-paper px-5 py-3.5 shadow-[4px_4px_0] shadow-ink">
            <span className="size-8 shrink-0">
              <Image src={StarIcon} alt="" className="size-full" />
            </span>
            <p className="font-body text-[14px] font-semibold text-soft">{t('fav.sharedNote')}</p>
          </div>
          {workerFavourites.map((item) => (
            <div
              key={item.id}
              className="border-b-[2.5px] border-dashed border-ink/25 py-3.5 last:border-0"
            >
              <div className="flex items-center gap-2">
                <h3 className="font-body text-[16px] font-bold">{item.title}</h3>
                <span
                  className={cn(
                    'rounded-full px-2.5 py-0.5 font-body text-[12px] font-bold',
                    item.tagColor === 'blue' ? 'bg-blue text-surface' : 'bg-ink/10 text-ink',
                  )}
                >
                  {item.tag}
                </span>
              </div>
              <p className="mt-1 font-body text-[13px] text-soft">
                {t('fav.from')} {item.org} · {item.meta}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
