'use client'

import { MaktabOfficeNav } from '@/components/MaktabOfficeNav'
import { MaktabTeamNav } from '@/components/MaktabTeamNav'
import { RoleRouteGuard } from '@/components/RoleRouteGuard'
import { StatusBadge } from '@/components/StatusBadge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button, buttonVariants } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useUser } from '@/contexts/UserContext'
import { Link } from '@/i18n/navigation'
import HandIcon from '@/icons/hand.svg'
import { formatNumber } from '@/lib/utils'
import { organizationClientApi } from '@/services/organizations/client'
import { workspaceApi } from '@/services/workspace/api'
import type { TeamMember } from '@/services/workspace/types'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'

const AVATAR_COLORS = ['red', 'gold', 'blue'] as const

function avatarColorProp(index: number): (typeof AVATAR_COLORS)[number] {
  return AVATAR_COLORS[index % AVATAR_COLORS.length]
}

const btnSm = 'h-auto px-[18px] py-[9px] text-[14.5px]'

function TeamContent() {
  const t = useTranslations('maktabTeam')

  const locale = useLocale()
  const { user } = useUser()
  const organization = user?.org?.legalName ?? ''
  const orgId = user?.org?.organizationId
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [removeId, setRemoveId] = useState<string | null>(null)
  const [adminCount, setAdminCount] = useState(0)
  const removeTarget = members.find((m) => m.accountId === removeId) ?? null
  const number = (value: number) => formatNumber(value, { locale })

  const loadTeam = useCallback(async () => {
    if (!orgId) return
    try {
      const res = await workspaceApi.getTeam(orgId)
      setMembers(res.data.items)
      setAdminCount(res.data.items.filter((m) => m.role === 'org_admin').length)
    } catch {
      // keep empty state
    } finally {
      setLoading(false)
    }
  }, [orgId])

  useEffect(() => {
    ;(async () => {
      await loadTeam()
    })()
  }, [loadTeam])

  const handleRemove = async (member: TeamMember) => {
    if (!orgId) return
    try {
      await organizationClientApi.removeMember(orgId, member.membershipId)
      setMembers((current) => current.filter((m) => m.membershipId !== member.membershipId))
      setExpanded(null)
      setRemoveId(null)
    } catch {
      // TODO: show error toast
    }
  }

  const badgeKey = (rating: unknown): 'basic' | 'pro' | 'elite' => {
    const val =
      typeof rating === 'string'
        ? rating
        : typeof rating === 'object' && rating !== null && 'overallIndex' in rating
          ? (rating as { overallIndex: string }).overallIndex
          : null
    if (val === 'elite' || val === 'pro' || val === 'basic') return val
    return 'basic'
  }

  if (loading) return null

  return (
    <div className="-mx-1.5 -mt-0.5 -mb-3">
      <header className="mb-2 flex flex-wrap items-end gap-5">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1] max-[520px]:text-[40px]">
          {t('title')}
        </h1>
        <p className="pb-2.5 font-body text-[17px] font-medium text-soft">
          {t('description', {
            organization,
            count: formatNumber(members.length, { locale }),
          })}
        </p>
      </header>

      <MaktabOfficeNav active="team" className="mt-5 mb-[22px]" />
      <MaktabTeamNav
        active="members"
        showDrafts
        counts={{
          members: members.length,
          admins: adminCount,
          assignments: 0,
          drafts: 0,
        }}
      />

      <div className="grid grid-cols-1 gap-5 min-[981px]:grid-cols-2">
        {[...members]
          .sort((a, b) => {
            const aIsSelf = a.accountId === user?.uuid ? 0 : 1
            const bIsSelf = b.accountId === user?.uuid ? 0 : 1
            return aIsSelf - bIsSelf
          })
          .map((member, index) => {
            const name = member.name ?? ''
            const isOpen = expanded === member.accountId
            const isSelf = member.accountId === user?.uuid
            const isAdmin = member.role === 'org_admin'
            const services = member.serviceMetrics?.completedServices ?? 0
            const capUsed = member.cap?.monthlyUsage ? Number(member.cap.monthlyUsage) : 0
            const capLimit = 80

            return (
              <article
                key={member.membershipId}
                className="rounded-panel border-3 border-ink bg-surface p-[24px_26px] shadow-[6px_6px_0] shadow-ink"
              >
                <div className="flex flex-wrap items-center gap-4">
                  <Avatar
                    color={avatarColorProp(index)}
                    size="lg"
                    className="size-[70px] shadow-[3px_3px_0]"
                  >
                    <AvatarFallback className="text-[29px]/[1]">{name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span className="min-w-[150px] flex-1">
                    <b className="block font-display text-[25px]/[1.2] font-normal">
                      <Link
                        href={`/member/${member.accountId}`}
                        className="text-inherit no-underline transition-colors hover:text-blue"
                      >
                        {name}
                      </Link>
                    </b>
                    <span className="mt-[3px] block font-body text-[14.5px] font-bold text-soft">
                      {member.headline ?? ''}
                    </span>
                  </span>
                  {isSelf && (
                    <span className="inline-block shrink-0 rounded-full border-[2.5px] border-ink bg-gold px-3.5 py-[5px] font-body text-[13.5px] font-extrabold">
                      {t('you')}
                    </span>
                  )}
                  <span
                    className={cn(
                      'inline-block rounded-full border-[2.5px] border-ink px-[13px] py-1 font-body text-[13px] font-extrabold',
                      isAdmin ? 'bg-red text-surface' : 'bg-surface',
                    )}
                  >
                    {t(isAdmin ? 'roleChip.admin' : 'roleChip.member')}
                  </span>

                  {member.rating && <StatusBadge shape="pill" rating={badgeKey(member.rating)} />}
                </div>

                <div className="mt-4 flex flex-wrap gap-2.5 border-t-[2.5px] border-dashed border-ink/25 pt-4">
                  <span className="min-w-[120px] flex-1 rounded-[16px] border-[2.5px] border-ink bg-paper p-[10px_15px]">
                    <span className="block font-body text-[12.5px] font-bold text-soft">
                      {t('stats.services')}
                    </span>
                    <span className="mt-1 block font-display text-[22px]/[1.2] tabular-nums">
                      {number(services)}
                    </span>
                  </span>
                  <span className="min-w-[120px] flex-1 rounded-[16px] border-[2.5px] border-ink bg-paper p-[10px_15px]">
                    <span className="block font-body text-[12.5px] font-bold text-soft">
                      {t('stats.cap')}
                    </span>
                    <span className="mt-1 block font-display text-[22px]/[1.2] tabular-nums">
                      {t('stats.capValue', {
                        used: number(capUsed),
                        limit: number(capLimit),
                      })}
                    </span>
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <Link
                    href={`/member/${member.accountId}`}
                    className={cn(buttonVariants(), 'h-auto px-5 py-[9px] text-[15px]')}
                  >
                    {t('actions.profile')}
                  </Link>
                  <Link
                    href="/maktab/team/assignments"
                    className={buttonVariants({
                      variant: 'outline',
                      effect: 'flat',
                      className: btnSm,
                    })}
                  >
                    {t('actions.assign')}
                  </Link>
                  <Button
                    variant="outline"
                    effect="flat"
                    aria-expanded={isOpen}
                    aria-controls={`more-${member.accountId}`}
                    onClick={() => setExpanded(isOpen ? null : member.accountId)}
                    className={cn(
                      btnSm,
                      'font-extrabold',
                      isOpen && 'bg-ink text-surface hover:bg-ink',
                    )}
                  >
                    {t(isOpen ? 'actions.less' : 'actions.more')}
                  </Button>
                  {isOpen && (
                    <div
                      id={`more-${member.accountId}`}
                      className="mt-3 flex w-full flex-wrap gap-2.5 border-t-[2.5px] border-dashed border-ink/25 pt-3.5"
                    >
                      <Link
                        href="/maktab/team/assignments"
                        className={buttonVariants({
                          variant: 'outline',
                          effect: 'flat',
                          className: btnSm,
                        })}
                      >
                        {t('actions.activeAssignments')}
                      </Link>
                      {!isAdmin && (
                        <Link
                          href="/maktab/team/admins"
                          className={buttonVariants({
                            variant: 'outline',
                            effect: 'flat',
                            className: btnSm,
                          })}
                        >
                          {t('actions.promote')}
                        </Link>
                      )}
                      {!isSelf && (
                        <Button
                          variant="destructive"
                          effect="flat"
                          className={btnSm}
                          onClick={() => setRemoveId(member.accountId)}
                        >
                          {t('actions.remove')}
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            )
          })}
      </div>

      <div className="mt-[26px] flex items-center gap-4 rounded-panel border-3 border-ink bg-gold p-[20px_24px] shadow-[6px_6px_0] shadow-ink">
        <span className="flex size-11 shrink-0 items-center justify-center">
          <Image src={HandIcon} alt="" className="h-auto max-h-full w-auto max-w-full" />
        </span>
        <p className="min-w-[200px] flex-1 font-body text-[16px]/[1.9] font-semibold">
          <b className="font-display text-[18px]">{t('notebox.title')}</b> {t('notebox.body')}
        </p>
      </div>

      {removeTarget && (
        <Dialog open onOpenChange={(open) => !open && setRemoveId(null)}>
          <DialogContent
            showCloseButton={false}
            overlayClassName="place-items-start overflow-y-auto bg-[rgba(26,23,20,0.55)] p-10 px-5"
            className="top-10 w-[min(520px,100%)] translate-y-0 p-[30px_28px]"
          >
            <span className="mb-3.5 block size-[54px]">
              <Image src={HandIcon} alt="" className="size-full" />
            </span>
            <DialogTitle className="font-display text-[27px]/[1.35] font-normal">
              {t('removeDialog.title', { name: removeTarget.name ?? '' })}
            </DialogTitle>
            <p className="mt-2.5 font-body text-[16px]/[1.9] font-medium text-soft">
              {t('removeDialog.body', { organization })}{' '}
              <b className="text-ink">{t('removeDialog.strong')}</b>
            </p>
            <div className="mt-[22px] flex flex-wrap gap-3">
              <Button
                variant="destructive"
                effect="flat"
                className={btnSm}
                onClick={() => handleRemove(removeTarget)}
              >
                {t('removeDialog.confirm')}
              </Button>
              <DialogClose
                className={buttonVariants({ variant: 'outline', effect: 'flat', className: btnSm })}
              >
                {t('removeDialog.cancel')}
              </DialogClose>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

export default function TeamPage() {
  return (
    <RoleRouteGuard roles={['org_admin']}>
      <TeamContent />
    </RoleRouteGuard>
  )
}
