'use client'

import { RoleRouteGuard } from '@/components/RoleRouteGuard'
import { Link } from '@/i18n/navigation'
import StarIcon from '@/icons/star.svg'
import { formatNumber } from '@/lib/utils'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useState } from 'react'
import {
  budgetStats,
  feedbackItems,
  impactAverages,
  networkMessages,
  networkStats,
  supportTickets,
} from './data'

type TabKey = 'network' | 'budget' | 'inbox' | 'messages'

export default function NetworkPage() {
  const t = useTranslations('maktabNetwork')
  const [tab, setTab] = useState<TabKey>('network')
  const locale = useLocale()

  return (
    <RoleRouteGuard roles={['emtedad_admin']}>
      {/* page header */}
      <div className="mb-0 flex flex-wrap items-end gap-5">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1]">{t('title')}</h1>
        <p className="font-body pb-2.5 text-[17px] font-medium text-soft">{t('subtitle')}</p>
      </div>

      {/* tab nav — .subnav .sn */}
      <nav className="mb-[26px] flex flex-wrap gap-2.5" role="tablist">
        {(['network', 'budget', 'inbox', 'messages'] as TabKey[]).map((key) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cn(
              'font-body cursor-pointer rounded-full border-[2.5px] border-ink px-[19px] py-[9px] text-[14.5px] font-extrabold shadow-[3px_3px_0] shadow-ink transition-[transform,box-shadow] duration-[120ms] hover:translate-x-px hover:translate-y-px hover:shadow-[1px_1px_0] hover:shadow-ink',
              tab === key ? 'bg-ink text-surface' : 'bg-surface text-ink',
            )}
          >
            {t(`tabs.${key}`)}
          </button>
        ))}
      </nav>

      {/* ─── Network overview pane ─── */}
      {tab === 'network' && (
        <>
          <div className="mb-6 grid grid-cols-4 gap-4 max-[900px]:grid-cols-2 max-[460px]:grid-cols-1">
            {networkStats.map((s) => (
              <div
                key={s.label}
                className={cn(
                  'relative flex flex-col rounded-panel border-3 border-ink p-[20px_22px_18px] shadow-[5px_5px_0] shadow-ink',
                  s.lead ? 'bg-gold' : 'bg-surface',
                )}
              >
                <div
                  className={cn(
                    'mb-3 grid size-8 place-items-center overflow-hidden',
                    s.lead ? 'opacity-[0.72]' : 'opacity-[0.52]',
                  )}
                >
                  <Image src={StarIcon} alt="" className="max-h-full max-w-full" />
                </div>
                <span className="font-display text-[42px]/[0.95] tabular-nums max-[460px]:text-[38px]">
                  {s.value}
                </span>
                <span className="font-body mt-[9px] text-[13.5px]/[1.5] font-extrabold">
                  {s.label}
                </span>
                <span
                  className={cn(
                    'font-body mt-auto border-t-[2.5px] border-dashed pt-[9px] text-[12.5px]/[1.65] font-semibold text-soft',
                    s.lead ? 'border-ink/40' : 'border-ink/[0.28]',
                  )}
                >
                  {s.note}
                </span>
              </div>
            ))}
          </div>

          {/* impact section — .impact (dark panel) */}
          <div className="mb-6 rounded-panel border-3 border-ink bg-ink p-[26px_28px] text-surface">
            <h2 className="font-display text-[24px]/[1.3] text-gold">أثر الشبكة بالأرقام</h2>
            <p className="font-body mt-[9px] text-[14.5px]/[1.85] font-semibold text-surface/80">
              الساعات والشهمهم مفصولين بقصد: منهم بنطلع متوسط سعر الساعة جوّه الشبكة، وبنقارنه بسعر
              السوق عشان نعرف الشبكة وفّرت قد إيه فعلًا.
            </p>
            {/* averages — .avg */}
            <div className="mt-5 grid grid-cols-2 gap-[14px] max-[620px]:grid-cols-1">
              {impactAverages.map((a) => (
                <div
                  key={a.label}
                  className="rounded-card border-[2.5px] border-surface/[0.35] bg-surface/10 p-[15px_17px]"
                >
                  <span className="font-body block text-[12.5px]/[1.6] font-bold text-surface/[0.78]">
                    {a.label}
                  </span>
                  <span className="mt-1.5 block font-display text-[30px]/[1.15] tabular-nums text-gold">
                    {a.value}
                    <small className="font-body ms-1.5 font-extrabold text-[14px] text-surface">
                      {a.unit}
                    </small>
                  </span>
                </div>
              ))}
            </div>
            {/* calculator — .calcbar */}
            <div className="mt-[22px] flex flex-wrap items-end gap-4 border-t-3 border-dashed border-surface/[0.35] pt-5">
              <div className="flex-none">
                <label
                  htmlFor="rate"
                  className="font-body mb-[7px] block text-[12.5px] font-bold text-surface/80"
                >
                  سعر الساعة في السوق (ج.م)
                </label>
                <input
                  id="rate"
                  type="number"
                  defaultValue={150}
                  min={0}
                  step={10}
                  inputMode="numeric"
                  className="w-[130px] rounded-field border-[2.5px] border-surface bg-surface px-[14px] py-2.5 font-display text-[22px] tabular-nums text-ink"
                />
              </div>
              <div className="min-w-[180px] flex-1">
                <span className="font-body block text-[12.5px] font-bold text-surface/80">
                  ٦٬٤٠٠ ساعة اتبادلت × سعر السوق
                </span>
                <b className="mt-1 block font-display text-[38px]/[1.1] tabular-nums text-gold">
                  ٩٦٠٬٠٠٠
                  <small className="font-body ms-[7px] text-[16px] font-extrabold text-surface">
                    ج.م
                  </small>
                </b>
              </div>
            </div>
            <p className="font-body mt-4 text-[14.5px]/[1.85] font-semibold text-surface/80">
              إجمالي حجم التبادل{' '}
              <b className="font-display text-[17px] font-normal text-gold">١٨٤٬٠٠٠ شهمهم</b> على{' '}
              <b className="font-display text-[17px] font-normal text-gold">٦٬٤٠٠ ساعة</b> — متوسط
              عام ٢٨٫٨ شهمهم للساعة.
            </p>
          </div>
        </>
      )}

      {/* ─── Budget pane ─── */}
      {tab === 'budget' && (
        <>
          <div className="mb-6 grid grid-cols-4 gap-4 max-[900px]:grid-cols-2 max-[460px]:grid-cols-1">
            {budgetStats.map((s) => (
              <div
                key={s.label}
                className={cn(
                  'relative flex flex-col rounded-panel border-3 border-ink p-[20px_22px_18px] shadow-[5px_5px_0] shadow-ink',
                  s.lead ? 'bg-gold' : 'bg-surface',
                )}
              >
                <div
                  className={cn(
                    'mb-3 grid size-8 place-items-center overflow-hidden',
                    s.lead ? 'opacity-[0.72]' : 'opacity-[0.52]',
                  )}
                >
                  <Image src={StarIcon} alt="" className="max-h-full max-w-full" />
                </div>
                <span className="font-display text-[42px]/[0.95] tabular-nums max-[460px]:text-[38px]">
                  {s.value}
                </span>
                <span className="font-body mt-[9px] text-[13.5px]/[1.5] font-extrabold">
                  {s.label}
                </span>
                <span
                  className={cn(
                    'font-body mt-auto border-t-[2.5px] border-dashed pt-[9px] text-[12.5px]/[1.65] font-semibold text-soft',
                    s.lead ? 'border-ink/40' : 'border-ink/[0.28]',
                  )}
                >
                  {s.note}
                </span>
              </div>
            ))}
          </div>
          {/* note — .note */}
          <div className="flex items-start gap-[13px] rounded-card border-[2.5px] border-dashed border-ink bg-paper p-[15px_18px]">
            <div className="grid size-[30px] shrink-0 place-items-center overflow-hidden opacity-60">
              <Image src={StarIcon} alt="" className="max-h-full max-w-full" />
            </div>
            <p className="font-body text-[14.5px]/[1.85] font-semibold text-soft">
              الفريق بيشارك في الأسواق <b className="font-extrabold text-ink">زي أي عضو</b>{' '}
              بميزانيته — بس عمره ما بيبقى وسيط ولا محكّم في عتابات.
            </p>
          </div>
        </>
      )}

      {/* ─── Inbox pane — .split > .inbox ─── */}
      {tab === 'inbox' && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-[18px] max-[860px]:grid-cols-1">
            {/* support tickets inbox */}
            <section className="rounded-panel border-3 border-ink bg-surface p-[22px_24px] shadow-[6px_6px_0] shadow-ink">
              <div className="mb-1.5 flex flex-wrap items-center gap-3">
                <div className="grid size-[30px] shrink-0 place-items-center overflow-hidden opacity-60">
                  <Image src={StarIcon} alt="" className="max-h-full max-w-full" />
                </div>
                <h2 className="min-w-[130px] flex-1 font-display text-[22px]/[1.3]">
                  بلاغات الدعم التقني
                </h2>
                <span className="font-body whitespace-nowrap rounded-full border-[2.5px] border-ink bg-gold px-3 py-[3px] text-[11.5px] font-extrabold">
                  مجدي
                </span>
              </div>
              <p className="font-body mb-4 text-[13.5px]/[1.75] font-semibold text-soft">
                أعطال وحاجات مش شغالة. منفصلة عن الملاحظات عشان مسارها ومسؤولها مختلفين.
              </p>
              {supportTickets.map((tk) => (
                <div
                  key={tk.id}
                  className="mb-[11px] flex items-start gap-3 rounded-card border-[2.5px] border-ink bg-paper p-[14px_16px]"
                >
                  <span
                    className={cn(
                      'grid size-[30px] shrink-0 place-items-center rounded-[9px] border-[2.5px] border-ink font-display text-[14px]/[1]',
                      tk.priorityHi ? 'bg-red text-surface' : 'bg-surface',
                    )}
                  >
                    {tk.priorityLabel}
                  </span>
                  <div className="min-w-0 flex-1">
                    <b className="font-body block text-[14.5px]/[1.5] font-extrabold">{tk.title}</b>
                    <span className="font-body mt-[5px] block text-[12.5px] font-semibold text-soft">
                      {tk.reporter} · {tk.time} · {tk.status}
                    </span>
                  </div>
                </div>
              ))}
              <div className="mt-4">
                <button className="font-body inline-flex items-center gap-[7px] rounded-full border-[2.5px] border-ink bg-surface px-[15px] py-[6px] text-[13px] font-extrabold shadow-[2px_2px_0] shadow-ink hover:bg-gold">
                  كل البلاغات
                </button>
              </div>
            </section>

            {/* feedback inbox */}
            <section className="rounded-panel border-3 border-ink bg-surface p-[22px_24px] shadow-[6px_6px_0] shadow-ink">
              <div className="mb-1.5 flex flex-wrap items-center gap-3">
                <div className="grid size-[30px] shrink-0 place-items-center overflow-hidden opacity-60">
                  <Image src={StarIcon} alt="" className="max-h-full max-w-full" />
                </div>
                <h2 className="min-w-[130px] flex-1 font-display text-[22px]/[1.3]">
                  ملاحظات وفيدباك الأعضاء
                </h2>
                <span className="font-body whitespace-nowrap rounded-full border-[2.5px] border-ink bg-gold px-3 py-[3px] text-[11.5px] font-extrabold">
                  عمار
                </span>
              </div>
              <p className="font-body mb-4 text-[13.5px]/[1.75] font-semibold text-soft">
                اقتراحات وآراء على التجربة. مش أعطال — دي مادة لتطوير البروتوكول والمنتج.
              </p>
              {feedbackItems.map((fb) => (
                <div
                  key={fb.id}
                  className="mb-[11px] flex items-start gap-3 rounded-card border-[2.5px] border-ink bg-paper p-[14px_16px]"
                >
                  <span className="grid size-[30px] shrink-0 place-items-center rounded-[9px] border-[2.5px] border-ink bg-surface font-display text-[14px]/[1]">
                    {fb.priorityLabel}
                  </span>
                  <div className="min-w-0 flex-1">
                    <b className="font-body block text-[14.5px]/[1.5] font-extrabold">{fb.title}</b>
                    <span className="font-body mt-[5px] block text-[12.5px] font-semibold text-soft">
                      {fb.reporter} · {fb.time}
                    </span>
                  </div>
                </div>
              ))}
              <div className="mt-4">
                <button className="font-body inline-flex items-center gap-[7px] rounded-full border-[2.5px] border-ink bg-surface px-[15px] py-[6px] text-[13px] font-extrabold shadow-[2px_2px_0] shadow-ink hover:bg-gold">
                  كل الملاحظات
                </button>
              </div>
            </section>
          </div>
          {/* note — .note */}
          <div className="flex items-start gap-[13px] rounded-card border-[2.5px] border-dashed border-ink bg-paper p-[15px_18px]">
            <div className="grid size-[30px] shrink-0 place-items-center overflow-hidden opacity-60">
              <Image src={StarIcon} alt="" className="max-h-full max-w-full" />
            </div>
            <p className="font-body text-[14.5px]/[1.85] font-semibold text-soft">
              الصندوقين منفصلين بقصد: <b className="font-extrabold text-ink">بلاغات الدعم</b> ليها
              مسار إصلاح ومسؤول، و<b className="font-extrabold text-ink">الملاحظات</b> بتتجمّع كمادة
              للحوكمة والتطوير. ومحدش منهم بيظهر في تاب الأعضاء.
            </p>
          </div>
        </>
      )}

      {/* ─── Messages pane — .mrow ─── */}
      {tab === 'messages' && (
        <div className="flex flex-col">
          {networkMessages.map((msg) => (
            <Link
              key={msg.id}
              href="#"
              className="mb-[14px] flex items-center gap-[14px] rounded-panel border-3 border-ink bg-surface p-[17px_20px] no-underline shadow-[5px_5px_0] shadow-ink transition-[transform,box-shadow] duration-[140ms] hover:translate-x-[-2px] hover:translate-y-[-3px] hover:shadow-[8px_9px_0] hover:shadow-ink"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-gold font-display text-[19px]/[1] shadow-[2px_2px_0] shadow-ink">
                {msg.initial}
              </span>
              <div className="min-w-0 flex-1">
                <b className="font-body block text-[16px]/[1.4] font-extrabold">{msg.name}</b>
                <p className="font-body mt-1 truncate text-[14px]/[1.6] font-medium text-soft">
                  {msg.lastMessage}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-[7px]">
                {msg.unread && msg.unread > 0 && (
                  <span className="grid h-6 min-w-6 place-items-center rounded-full border-[2.5px] border-ink bg-red px-[7px] font-display text-[13px]/[1] text-surface">
                    {msg.unread! > 9
                      ? `${formatNumber(9, { locale })}+`
                      : formatNumber(msg.unread!, { locale })}
                  </span>
                )}
                <span className="font-body whitespace-nowrap text-[12.5px] font-semibold text-soft">
                  {msg.time}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </RoleRouteGuard>
  )
}
