'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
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
import { Link } from '@/i18n/navigation'
import BuildingIcon from '@/icons/building.svg'
import { DISPLAY_TIME_ZONE, formatNumber } from '@/lib/utils'
import { workspaceApi } from '@/services/workspace/api'
import type { ManagedOrganization } from '@/services/workspace/types'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import { useState, type ReactNode } from 'react'

type Filter = 'all' | string

const filterClass =
  'h-auto px-[19px] py-[9px] text-[14.5px] shadow-[3px_3px_0] shadow-ink hover:translate-x-px hover:translate-y-px hover:shadow-[1px_1px_0]'
const miniButtonClass = 'h-auto px-[15px] py-1.5 text-[13px] shadow-[2px_2px_0] shadow-ink'

export function OrganizationsList({ initialItems }: { initialItems: ManagedOrganization[] }) {
  const t = useTranslations('management.organizations')
  const locale = useLocale()
  const [organizations, setOrganizations] = useState(initialItems)
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')

  const handleFilterChange = async (value: string[]) => {
    const next = (value[0] ?? 'all') as Filter
    setFilter(next)
    try {
      const params: Record<string, string> = {}
      if (next !== 'all') params.status = next === 'invited' ? 'pending_approval' : next
      const res = await workspaceApi.getManagementOrganizations(params)
      setOrganizations(res.data.items)
    } catch {
      // keep current state
    }
  }

  const date = (value: string, includeYear = true) =>
    new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: includeYear ? 'numeric' : undefined,
      timeZone: DISPLAY_TIME_ZONE,
    }).format(new Date(value))

  const [suspendTarget, setSuspendTarget] = useState<ManagedOrganization | null>(null)
  const [suspendOpen, setSuspendOpen] = useState(false)

  const handleSuspend = async () => {
    if (!suspendTarget) return
    try {
      await workspaceApi.suspendOrganization(suspendTarget.organizationId)
      setOrganizations((items) =>
        items.map((org) =>
          org.organizationId !== suspendTarget.organizationId
            ? org
            : { ...org, status: 'suspended' },
        ),
      )
      setSuspendOpen(false)
      toast.add({ title: t('suspendedSuccess') })
    } catch {
      toast.add({ title: t('error') })
    }
  }

  const handleReactivate = async (org: ManagedOrganization) => {
    try {
      await workspaceApi.reactivateOrganization(org.organizationId)
      setOrganizations((items) =>
        items.map((item) =>
          item.organizationId !== org.organizationId ? item : { ...item, status: 'active' },
        ),
      )
      toast.add({ title: t('reactivatedSuccess') })
    } catch {
      toast.add({ title: t('error') })
    }
  }

  const needle = query.trim().toLocaleLowerCase(locale)
  const visible = organizations.filter(
    (item) => !needle || item.name.toLocaleLowerCase(locale).includes(needle),
  )

  const filters = (['all', 'invited', 'active', 'suspended'] as const).map((value) => ({
    value,
    label: t(`filters.${value}`),
  }))

  return (
    <>
      <section className="mb-[22px] flex flex-wrap gap-3">
        <label className="flex min-w-[200px] flex-1">
          <span className="sr-only">{t('searchLabel')}</span>
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('searchPlaceholder')}
            className="rounded-full bg-surface px-[22px] py-3 text-[16px]"
          />
        </label>
        <Link href="/management/organizations/invite">
          <Button className="h-auto px-[26px] py-[11px] text-[16px]">{t('inviteCta')}</Button>
        </Link>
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

      <div>
        {visible.map((item) => (
          <OrganizationRow
            key={item.organizationId}
            item={item}
            locale={locale}
            date={date}
            onResend={async () => {
              try {
                const res = await workspaceApi.resendInvitation(item.organizationId)
                setOrganizations((items) =>
                  items.map((org) =>
                    org.organizationId === item.organizationId
                      ? { ...org, invitationExpiresAt: res.expiresAt }
                      : org,
                  ),
                )
                toast.add({ title: t('resent') })
              } catch {
                toast.add({ title: t('error') })
              }
            }}
            onWithdraw={async () => {
              try {
                await workspaceApi.withdrawInvitation(item.organizationId)
                setOrganizations((items) =>
                  items.filter(({ organizationId }) => organizationId !== item.organizationId),
                )
                toast.add({ title: t('withdrawn') })
              } catch {
                toast.add({ title: t('error') })
              }
            }}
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

      {visible.length === 0 && (
        <EmptyState icon={BuildingIcon} title={t('emptyTitle')} description={t('empty')} />
      )}

      <Dialog open={suspendOpen} onOpenChange={setSuspendOpen}>
        <DialogContent closeLabel={t('dialogClose')}>
          <DialogTitle>{t('suspendDialog.title')}</DialogTitle>
          <DialogDescription>
            {t('suspendDialog.description', { name: suspendTarget?.name ?? '' })}
          </DialogDescription>
          <div className="flex flex-wrap justify-end gap-2.5">
            <DialogClose
              render={<Button variant="outline" className="h-auto px-5 py-2.5 text-[15px]" />}
            >
              {t('suspendDialog.cancel')}
            </DialogClose>
            <Button
              className="h-auto bg-red px-5 py-2.5 text-[15px] text-surface hover:bg-ink"
              onClick={handleSuspend}
            >
              {t('suspendDialog.confirm')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

function OrganizationRow({
  item,
  locale,
  date,
  onResend,
  onWithdraw,
  onToggle,
}: {
  item: ManagedOrganization
  locale: string
  date: (value: string, includeYear?: boolean) => string
  onResend: () => void | Promise<void>
  onWithdraw: () => void | Promise<void>
  onToggle: () => void
}) {
  const t = useTranslations('management.organizations')
  const name = item.name
  const statusKey = item.status === 'pending_approval' ? 'invited' : item.status
  const isInvited = statusKey === 'invited'
  const isActive = statusKey === 'active'
  const isSuspended = statusKey === 'suspended'

  const meta: ReactNode[] = []
  if (isInvited) {
    meta.push(t('invitationSent', { date: date(item.createdAt, false) }))
    if (item.invitationExpiresAt) {
      meta.push(t('invitationExpires', { days: 14 }))
    }
  } else if (isActive) {
    meta.push(t('joined', { date: date(item.createdAt) }))
    if (item.memberCount != null) {
      meta.push(t('teamMembers', { count: formatNumber(item.memberCount, { locale }) }))
    }
    if (item.hakimaTokens != null) {
      meta.push(t('hakimaTokens', { count: formatNumber(item.hakimaTokens, { locale }) }))
    }
  } else if (isSuspended) {
    meta.push(t('suspendedAt', { date: date(item.createdAt, false) }))
    if (item.suspensionReason) {
      meta.push(t('reason', { reason: item.suspensionReason }))
    }
  }

  return (
    <article className="mb-4 rounded-panel border-[3px] border-ink bg-surface px-[22px] py-5 shadow-[5px_5px_0] shadow-ink transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-[3px] hover:shadow-[8px_9px_0]">
      <div className="flex flex-wrap items-start gap-3">
        <Avatar className="size-10" effect="flat">
          {item.imageUrl && <AvatarImage src={item.imageUrl} alt={name} />}
          <AvatarFallback>{name.charAt(0)}</AvatarFallback>
        </Avatar>
        <h2 className="min-w-[170px] flex-1 font-display text-[22px]/[1.3]">
          <Link
            href={`/organization/${item.organizationId}`}
            className="inline border-b-[2.5px] border-red pb-px font-normal text-ink hover:text-red"
          >
            {name}
          </Link>
        </h2>
        <span
          className={cn(
            'shrink-0 rounded-full border-[2.5px] border-ink px-[13px] py-1 font-body text-[12.5px] font-extrabold whitespace-nowrap',
            isInvited ? 'bg-gold' : isActive ? 'bg-[#9cc49b]' : 'bg-tint',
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
          {isInvited && (
            <>
              <Button
                type="button"
                variant="outline"
                className={miniButtonClass}
                onClick={onResend}
              >
                {t('actions.resend')}
              </Button>
              <Button
                type="button"
                variant="outline"
                className={miniButtonClass}
                onClick={onWithdraw}
              >
                {t('actions.withdraw')}
              </Button>
            </>
          )}
          {isActive && (
            <>
              <Link href={`/organization/${item.organizationId}`}>
                <Button type="button" variant="outline" className={miniButtonClass}>
                  {t('actions.profile')}
                </Button>
              </Link>
              <Button
                type="button"
                variant="outline"
                className={miniButtonClass}
                onClick={onToggle}
              >
                {t('actions.suspend')}
              </Button>
            </>
          )}
          {isSuspended && (
            <>
              <Link href="/etabat">
                <Button type="button" variant="outline" className={miniButtonClass}>
                  {t('actions.decision')}
                </Button>
              </Link>
              <Button
                type="button"
                className={cn(miniButtonClass, 'bg-red text-surface hover:bg-ink')}
                onClick={onToggle}
              >
                {t('actions.activate')}
              </Button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}
