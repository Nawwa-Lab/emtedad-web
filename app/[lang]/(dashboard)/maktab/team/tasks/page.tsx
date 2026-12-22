'use client'

import { MaktabOfficeNav } from '@/components/MaktabOfficeNav'
import { MaktabTeamNav } from '@/components/MaktabTeamNav'
import { RoleRouteGuard } from '@/components/RoleRouteGuard'
import HandIcon from '@/icons/hand.svg'
import BalanceIcon from '@/icons/balance.svg'
import { cn } from 'cn'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { type TaskStatus, tasks } from './data'

type FilterKey = 'all' | TaskStatus

const tagColors: Record<TaskStatus, string> = {
  done: 'bg-gold text-ink',
  in_progress: 'bg-blue text-surface',
  pending: 'bg-surface text-soft border-dashed',
  assigned: 'bg-surface text-soft border-dashed',
}

const chipBase =
  'font-body relative cursor-pointer rounded-full border-[2.5px] border-ink px-[18px] py-[9px] text-[14.5px] font-bold transition-[transform,box-shadow] duration-[120ms] hover:-translate-x-px hover:-translate-y-0.5 hover:shadow-[3px_3px_0] hover:shadow-ink'

export default function TasksPage() {
  const t = useTranslations('maktabTasks')
  const [filter, setFilter] = useState<FilterKey>('all')

  const filtered = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter)
  const counts: Record<FilterKey, number> = {
    all: tasks.length,
    assigned: tasks.filter((t) => t.status === 'assigned').length,
    pending: tasks.filter((t) => t.status === 'pending').length,
    in_progress: tasks.filter((t) => t.status === 'in_progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
  }

  return (
    <RoleRouteGuard roles={['org_admin']}>
      <div className="mb-2 flex flex-wrap items-end gap-5">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1]">{t('title')}</h1>
        <p className="font-body pb-2.5 text-[17px] font-medium text-soft">{t('subtitle')}</p>
      </div>

      <MaktabOfficeNav active="team" />
      <MaktabTeamNav active="tasks" counts={{ members: 5, admins: 2, tasks: tasks.length }} />

      {/* headrow: filter chips + create button */}
      <div className="mb-5 flex flex-wrap items-center gap-[14px]">
        <div className="flex flex-1 flex-wrap gap-[9px]">
          {(['all', 'assigned', 'pending', 'in_progress', 'done'] as FilterKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={cn(
                chipBase,
                filter === key ? 'bg-ink text-surface' : 'bg-surface text-ink',
              )}
            >
              {t(`filters.${key}`)}
              <span
                className={cn(
                  'absolute -start-[11px] -top-[11px] grid min-w-[24px] place-items-center rounded-full border-[2.5px] border-ink px-1.5 font-body text-[13px] font-extrabold leading-none shadow-[2px_2px_0] shadow-ink',
                  filter === key ? 'bg-ink text-surface' : 'bg-red text-surface',
                )}
                style={{ height: 24 }}
              >
                {counts[key]}
              </span>
            </button>
          ))}
        </div>
        <button className="font-body ms-auto inline-block cursor-pointer rounded-full border-[2.5px] border-ink bg-red px-[26px] py-[11px] text-base font-extrabold text-surface shadow-[4px_4px_0] shadow-ink transition-[transform,box-shadow] duration-100 hover:translate-x-px hover:translate-y-px hover:shadow-[2px_2px_0]">
          {t('createTask')}
        </button>
      </div>

      {/* task cards */}
      <div className="flex flex-col gap-[18px]">
        {filtered.map((task) => (
          <article
            key={task.id}
            className="rounded-panel border-3 border-ink bg-surface p-[20px_22px] shadow-[5px_5px_0] shadow-ink"
          >
            {/* header */}
            <div className="flex flex-wrap items-start gap-[14px]">
              <h3 className="min-w-[230px] flex-1 font-display text-[26px]/[1.3]">{task.title}</h3>
              <span
                className={cn(
                  'font-body shrink-0 rounded-full border-[2.5px] border-ink px-[14px] py-[5px] text-[13.5px] font-extrabold',
                  tagColors[task.status],
                )}
              >
                {task.statusLabel}
              </span>
            </div>

            {/* related offer */}
            {task.relatedOffer && (
              <p className="font-body mt-1.5 text-[15px] font-semibold leading-[1.8] text-soft">
                {t('relatedTo')}{' '}
                <span className="border-b-[2.5px] border-blue font-bold text-blue">
                  {task.relatedOffer}
                </span>
                {task.relatedOrg && ` ${t('with')} ${task.relatedOrg}`}
                {task.relatedValue && ` · ${task.relatedValue}`}
              </p>
            )}

            {/* fact tiles */}
            <div className="mt-4 flex flex-wrap gap-3 border-t-[2.5px] border-dashed border-ink/25 pt-4">
              <div className="min-w-[150px] flex-1 rounded-card border-[2.5px] border-ink bg-paper px-[15px] py-[10px]">
                <span className="font-body block text-[12.5px] font-bold text-soft">
                  {t('assignee')}
                </span>
                <span className="mt-1 block font-display text-[20px]/[1.25]">
                  <span className="me-1.5 inline-grid size-[26px] place-items-center rounded-full border-2 border-ink bg-paper align-middle font-display text-[13px]">
                    {task.assigneeInitial}
                  </span>
                  {task.assigneeName}
                </span>
              </div>
              <div className="min-w-[150px] flex-1 rounded-card border-[2.5px] border-ink bg-paper px-[15px] py-[10px]">
                <span className="font-body block text-[12.5px] font-bold text-soft">
                  {t('deadline')}
                </span>
                <span className="mt-1 block font-display text-[20px]/[1.25]">{task.deadline}</span>
              </div>
              {task.extraFacts?.map((f) => (
                <div
                  key={f.label}
                  className="min-w-[150px] flex-1 rounded-card border-[2.5px] border-ink bg-paper px-[15px] py-[10px]"
                >
                  <span className="font-body block text-[12.5px] font-bold text-soft">
                    {f.label}
                  </span>
                  <span className="mt-1 block font-display text-[20px]/[1.25]">{f.value}</span>
                </div>
              ))}
            </div>

            {/* awaiting approval box */}
            {task.awaitingApproval && (
              <div className="mt-4 flex flex-wrap items-center gap-[14px] rounded-card border-3 border-ink bg-gold px-5 py-4">
                <Image src={HandIcon} alt="" className="size-[38px] shrink-0" />
                <p className="font-body min-w-[190px] flex-1 text-[15.5px] font-bold leading-[1.85]">
                  {task.awaitingNote}
                </p>
                <button className="font-body shrink-0 cursor-pointer rounded-full border-[2.5px] border-ink bg-red px-[22px] py-[10px] text-[15px] font-extrabold text-surface shadow-[4px_4px_0] shadow-ink transition-[transform,box-shadow] duration-100 hover:translate-x-px hover:translate-y-px hover:shadow-[2px_2px_0]">
                  {t('approve')}
                </button>
              </div>
            )}

            {/* action buttons */}
            <div className="mt-4 flex flex-wrap gap-[10px]">
              {task.actions.map((a) =>
                a.variant === 'danger' ? (
                  <button
                    key={a.label}
                    className="font-body cursor-pointer rounded-full border-[2.5px] border-red bg-surface px-[18px] py-[9px] text-[14.5px] font-bold text-red hover:border-ink hover:bg-red hover:text-surface"
                  >
                    {a.label}
                  </button>
                ) : (
                  <button
                    key={a.label}
                    className="font-body cursor-pointer rounded-full border-[2.5px] border-ink bg-surface px-[18px] py-[9px] text-[14.5px] font-bold hover:bg-gold"
                  >
                    {a.label}
                  </button>
                ),
              )}
            </div>
          </article>
        ))}
      </div>

      {/* explanatory note */}
      <div className="mt-4 flex items-start gap-[13px] rounded-card border-[2.5px] border-dashed border-ink bg-paper p-[15px_18px]">
        <div className="grid size-[30px] shrink-0 place-items-center overflow-hidden opacity-50">
          <Image src={BalanceIcon} alt="" className="max-h-full max-w-full" />
        </div>
        <p className="font-body text-[14.5px]/[1.85] font-semibold text-soft">
          <b className="font-extrabold text-ink">{t('noteTitle')}</b> {t('noteBody')}
        </p>
      </div>
    </RoleRouteGuard>
  )
}
