'use client'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import { toast } from '@/components/ui/toast'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'
import { Link } from '@/i18n/navigation'
import CirclesIcon from '@/icons/circles.svg'
import { workspaceApi } from '@/services/workspace/api'
import type { ManagedMember } from '@/services/workspace/types'
import { cn } from 'cn'
import { DISPLAY_TIME_ZONE } from '@/lib/utils'
import { useLocale, useTranslations } from 'next-intl'
import { useCallback, useRef, useState, type ReactNode } from 'react'

type Filter = 'all' | 'team' | 'community' | 'suspended'

const filterClass =
  'h-auto px-[19px] py-[9px] text-[14.5px] shadow-[3px_3px_0] shadow-ink hover:translate-x-px hover:translate-y-px hover:shadow-[1px_1px_0]'
const miniButtonClass = 'h-auto px-[15px] py-1.5 text-[13px] shadow-[2px_2px_0] shadow-ink'

export function MembersList({ initialItems }: { initialItems: ManagedMember[] }) {
  const t = useTranslations('management.members')
  const locale = useLocale()
  const [members, setMembers] = useState(initialItems)
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const filterRef = useRef<Filter>('all')

  const fetchMembers = useCallback(async (q: string, signal: AbortSignal, status?: Filter) => {
    const params: Record<string, string> = {}
    const f = status ?? filterRef.current
    if (f !== 'all') params.status = f
    if (q) params.q = q
    return workspaceApi.getManagementMembers(params, signal)
  }, [])

  const handleFilterChange = async (value: string[]) => {
    const next = (value[0] ?? 'all') as Filter
    setFilter(next)
    filterRef.current = next
    try {
      const controller = new AbortController()
      const res = await fetchMembers(query, controller.signal, next)
      setMembers(res.data.items)
    } catch {
      // keep current state
    }
  }

  const handleSearchResult = useCallback(
    (res: Awaited<ReturnType<typeof workspaceApi.getManagementMembers>>) => {
      setMembers(res.data.items)
    },
    [],
  )

  const { search: debouncedSearch, loading } = useDebouncedSearch(
    useCallback((q: string, signal: AbortSignal) => fetchMembers(q, signal), [fetchMembers]),
    handleSearchResult,
  )

  const handleQueryChange = (value: string) => {
    setQuery(value)
    debouncedSearch(value?.trim())
  }

  const date = (value: string, includeYear = true) =>
    new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: includeYear ? 'numeric' : undefined,
      timeZone: DISPLAY_TIME_ZONE,
    }).format(new Date(value))

  const [suspendTarget, setSuspendTarget] = useState<ManagedMember | null>(null)
  const [suspendOpen, setSuspendOpen] = useState(false)
  const reasonRef = useRef<HTMLTextAreaElement>(null)

  const handleSuspendConfirm = async () => {
    if (!suspendTarget) return
    const reason = reasonRef.current?.value.trim()
    if (!reason) return
    try {
      const result = await workspaceApi.memberDecision(suspendTarget.accountId, 'suspend', {
        reason,
      })
      setMembers((items) =>
        items.map((item) =>
          item.accountId !== suspendTarget.accountId
            ? item
            : { ...item, status: result.status, decisions: result.decisions },
        ),
      )
      setSuspendOpen(false)
      toast.add({ title: t('suspended') })
    } catch {
      toast.add({ title: t('error') })
    }
  }

  const handleReactivate = async (member: ManagedMember) => {
    try {
      const result = await workspaceApi.memberDecision(member.accountId, 'reactivate', {
        reason: t('reactivateReason'),
      })
      setMembers((items) =>
        items.map((item) =>
          item.accountId !== member.accountId
            ? item
            : { ...item, status: result.status, decisions: result.decisions },
        ),
      )
      toast.add({ title: t('reactivated') })
    } catch {
      toast.add({ title: t('error') })
    }
  }

  const filters = (['all', 'team', 'community', 'suspended'] as const).map((value) => ({
    value,
    label: t(`filters.${value}`),
  }))

  return (
    <>
      <section className="mb-[22px] flex flex-wrap gap-3">
        <label className="relative flex min-w-[220px] flex-1 items-center">
          <span className="sr-only">{t('searchLabel')}</span>
          <Input
            type="search"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            placeholder={t('searchPlaceholder')}
            className="rounded-full bg-surface px-[22px] py-3 text-[16px]"
          />
        </label>
        <p className="w-full font-body text-[13px]/[1.7] font-semibold text-soft">
          {t('searchHint')}
        </p>
      </section>

      <ToggleGroup
        role="tablist"
        aria-label={t('searchLabel')}
        className="mb-[26px] flex flex-wrap gap-2.5"
        onValueChange={handleFilterChange}
      >
        {filters.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            type="button"
            role="tab"
            variant="outline"
            aria-selected={filter === option.value}
            className={cn(
              filterClass,
              filter === option.value && 'bg-ink text-surface hover:bg-ink',
            )}
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      {loading ? (
        <div className="flex items-center justify-center py-16" role="status" aria-busy="true">
          <span className="flex gap-1.5">
            <span className="size-2 animate-bounce rounded-full bg-ink [animation-delay:-0.3s]" />
            <span className="size-2 animate-bounce rounded-full bg-ink [animation-delay:-0.15s]" />
            <span className="size-2 animate-bounce rounded-full bg-ink" />
          </span>
        </div>
      ) : members.length === 0 ? (
        <EmptyState icon={CirclesIcon} title={t('emptyTitle')} description={t('empty')} />
      ) : (
        <div>
          {members.map((item) => (
            <MemberRow
              key={item.accountId}
              item={item}
              locale={locale}
              date={date}
              onToggle={() => {
                if (item.status === 'suspended') {
                  handleReactivate(item)
                } else {
                  setSuspendTarget(item)
                  setSuspendOpen(true)
                }
              }}
            />
          ))}
        </div>
      )}

      <Dialog open={suspendOpen} onOpenChange={setSuspendOpen}>
        <DialogContent closeLabel={t('dialogClose')}>
          <DialogTitle>{t('suspendDialog.title')}</DialogTitle>
          <DialogDescription>
            {t('suspendDialog.description', {
              name: suspendTarget?.name ?? suspendTarget?.handle ?? '',
            })}
          </DialogDescription>
          <label className="mb-4 block">
            <span className="mb-1.5 block font-body text-[14px] font-semibold">
              {t('suspendDialog.reasonLabel')}
            </span>
            <textarea
              ref={reasonRef}
              className="w-full rounded-card border-[2.5px] border-ink bg-paper px-4 py-3 font-body text-[15px] outline-none focus:border-red"
              rows={3}
              placeholder={t('suspendDialog.reasonPlaceholder')}
            />
          </label>
          <div className="flex flex-wrap justify-end gap-2.5">
            <DialogClose
              render={<Button variant="outline" className="h-auto px-5 py-2.5 text-[15px]" />}
            >
              {t('suspendDialog.cancel')}
            </DialogClose>
            <Button
              className="h-auto bg-red px-5 py-2.5 text-[15px] text-surface hover:bg-ink"
              onClick={handleSuspendConfirm}
            >
              {t('suspendDialog.confirm')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

function MemberRow({
  item,
  date,
  onToggle,
}: {
  item: ManagedMember
  locale: string
  date: (value: string, includeYear?: boolean) => string
  onToggle: () => void
}) {
  const t = useTranslations('management.members')
  const name = item.name ?? item.handle ?? item.accountId
  const orgMembership = item.memberships[0]
  const isSuspended = item.status === 'suspended'

  const isTeam = item.memberships.length > 0
  const statusKey = isSuspended ? 'suspended' : isTeam ? 'team' : 'community'

  const lastSuspension = isSuspended
    ? [...(item.decisions ?? [])].reverse().find((d) => d.status === 'suspended')
    : null

  const meta: ReactNode[] = isSuspended
    ? [
        t('suspendedPrevious', {
          previous: isTeam ? t('status.team') : t('status.community'),
        }),
        ...(lastSuspension ? [t('suspendedAt', { date: date(lastSuspension.at, false) })] : []),
        ...(lastSuspension ? [t('reason', { reason: lastSuspension.reason })] : []),
      ]
    : [
        ...(orgMembership
          ? [
              <span key="org">
                {t('teamPrefix')}{' '}
                <Link
                  href={`/organization/${orgMembership.organizationId}`}
                  className="inline border-b-[2.5px] border-red pb-px font-extrabold text-ink hover:text-red"
                >
                  {orgMembership.name}
                </Link>
              </span>,
            ]
          : []),
        ...(statusKey === 'community' ? [t('status.community')] : []),
        t('joinedMale', { date: date(item.createdAt) }),
        ...(item.balance?.spendableAmount != null
          ? [t('balance', { balance: item.balance.spendableAmount })]
          : []),
      ]

  return (
    <article className="mb-4 rounded-panel border-[3px] border-ink bg-surface px-[22px] py-5 shadow-[5px_5px_0] shadow-ink transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-[3px] hover:shadow-[8px_9px_0]">
      <div className="flex flex-wrap items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-gold font-display text-[18px]/[1]">
          {name.charAt(0)}
        </span>
        <h2 className="min-w-[170px] flex-1 font-display text-[22px]/[1.3]">
          <Link
            href={`/member/${item.accountId}`}
            className="inline border-b-[2.5px] border-red pb-px font-normal text-ink hover:text-red"
          >
            {name}
          </Link>
        </h2>
        {item.handle && (
          <span
            className="inline-flex items-center rounded-full border-[2.5px] border-ink bg-paper px-[13px] py-[3px] font-body text-[13.5px] font-bold text-soft"
            dir="ltr"
          >
            {item.handle}
          </span>
        )}
        <span
          className={cn(
            'shrink-0 rounded-full border-[2.5px] border-ink px-[13px] py-1 font-body text-[12.5px] font-extrabold whitespace-nowrap',
            statusKey === 'team'
              ? 'bg-blue text-surface'
              : statusKey === 'suspended'
                ? 'bg-tint'
                : 'bg-paper',
          )}
        >
          {t(`status.${statusKey}`)}
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-2.5 font-body text-[14px] font-semibold text-soft">
        {meta.map((part, index) => (
          <span key={index} className="contents">
            {index > 0 && <span className="block h-[22px] w-[3px] shrink-0 rounded-sm bg-ink/20" />}
            {typeof part === 'string' ? <span>{part}</span> : part}
          </span>
        ))}
      </div>

      <div className="mt-[15px] flex flex-wrap items-center gap-3 border-t-[2.5px] border-dashed border-ink/30 pt-3.5">
        <div className="ms-auto flex flex-wrap gap-2.5">
          <Link href={isSuspended ? '/etabat' : `/member/${item.accountId}`}>
            <Button type="button" variant="outline" className={miniButtonClass}>
              {t(`actions.${isSuspended ? 'decision' : 'profile'}`)}
            </Button>
          </Link>
          <Button
            type="button"
            variant={isSuspended ? 'primary' : 'outline'}
            className={miniButtonClass}
            onClick={onToggle}
          >
            {t(`actions.${isSuspended ? 'activate' : 'suspend'}`)}
          </Button>
        </div>
      </div>
    </article>
  )
}
