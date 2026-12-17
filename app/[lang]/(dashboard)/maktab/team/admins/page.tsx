'use client'

import { MaktabOfficeNav } from '@/components/MaktabOfficeNav'
import { MaktabTeamNav } from '@/components/MaktabTeamNav'
import { RoleRouteGuard } from '@/components/RoleRouteGuard'
import { StatusBadge } from '@/components/StatusBadge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { useUser } from '@/contexts/UserContext'
import { Link } from '@/i18n/navigation'
import CirclesIcon from '@/icons/circles.svg'
import HandIcon from '@/icons/hand.svg'
import KeyIcon from '@/icons/key.svg'
import { formatNumber } from '@/lib/utils'
import { organizationClientApi } from '@/services/organizations/client'
import { workspaceApi } from '@/services/workspace/api'
import type { TeamMember } from '@/services/workspace/types'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'

const cardClass =
  'mb-[26px] rounded-panel border-3 border-ink bg-surface p-[28px_30px] shadow-[6px_6px_0] shadow-ink'
const cardTitleClass = 'flex items-center gap-[13px] font-display text-[30px]/[1.2]'
const cardSubClass = 'mt-2 max-w-[790px] font-body text-[16.5px]/[1.95] font-medium text-soft'
const rowClass =
  'flex flex-wrap items-center gap-3.5 border-b-[2.5px] border-dashed border-ink/25 py-4 last:border-0'
const btnSm = 'h-auto px-[18px] py-[9px] text-[14.5px]'

const AVATAR_COLORS = ['red', 'gold', 'blue'] as const

function avatarColorProp(index: number): (typeof AVATAR_COLORS)[number] {
  return AVATAR_COLORS[index % AVATAR_COLORS.length]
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

function AdminsContent() {
  const t = useTranslations('maktabAdmins')

  const locale = useLocale()
  const { user } = useUser()
  const organization = user?.org?.legalName ?? ''
  const orgId = user?.org?.organizationId
  const currentUserId = user?.uuid

  const [admins, setAdmins] = useState<TeamMember[]>([])
  const [allMembers, setAllMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const number = (value: number) => formatNumber(value, { locale })

  const loadData = useCallback(async () => {
    if (!orgId) return
    try {
      const [adminsRes, teamRes] = await Promise.all([
        workspaceApi.getAdmins(orgId),
        workspaceApi.getTeam(orgId),
      ])
      setAdmins(adminsRes.data.items)
      setAllMembers(teamRes.data.items)
    } catch {
      // keep empty state
    } finally {
      setLoading(false)
    }
  }, [orgId])

  useEffect(() => {
    ;(async () => {
      await loadData()
    })()
  }, [loadData])

  const promotable = allMembers.filter(
    (m) => !admins.some((admin) => admin.accountId === m.accountId),
  )

  const handleDemote = async (member: TeamMember) => {
    if (!orgId) return
    try {
      await organizationClientApi.demoteMember(orgId, member.membershipId)
      setAdmins((current) => current.filter((a) => a.membershipId !== member.membershipId))
    } catch {
      // TODO: show error toast
    }
  }

  const handlePromote = async (member: TeamMember) => {
    if (!orgId) return
    try {
      await organizationClientApi.promoteMember(orgId, member.membershipId)
      setAdmins((current) => [...current, { ...member, role: 'org_admin' }])
    } catch {
      // TODO: show error toast
    }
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
            admins: admins.length,
            members: allMembers.length,
          })}
        </p>
      </header>

      <MaktabOfficeNav active="team" className="mt-5 mb-[22px]" />
      <MaktabTeamNav
        active="admins"
        counts={{
          members: allMembers.length,
          admins: admins.length,
          assignments: 0,
          drafts: 0,
        }}
      />

      <section className={cardClass}>
        <h2 className={cardTitleClass}>
          <span className="size-[38px] shrink-0">
            <Image src={KeyIcon} alt="" className="size-full" />
          </span>
          {t('currentTitle')}
        </h2>
        <p className={cardSubClass}>{t('currentDescription')}</p>
        <div className="mt-[18px]">
          {[...admins]
            .sort((a, b) => {
              const aIsSelf = a.accountId === currentUserId ? 0 : 1
              const bIsSelf = b.accountId === currentUserId ? 0 : 1
              return aIsSelf - bIsSelf
            })
            .map((admin, index) => {
              const name = admin.name ?? ''
              const isSelf = admin.accountId === currentUserId

              return (
                <div key={admin.membershipId} className={rowClass}>
                  <span className="flex min-w-[210px] flex-1 items-center gap-3">
                    <Avatar
                      color={avatarColorProp(index)}
                      className="size-[52px] shadow-[2px_2px_0]"
                    >
                      <AvatarFallback className="text-[22px]/[1]">{name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span>
                      <b className="block font-display text-[21px]/[1.2] font-normal">
                        <Link
                          href={`/member/${admin.accountId}`}
                          className="text-inherit no-underline transition-colors hover:text-blue"
                        >
                          {name}
                        </Link>
                      </b>
                      <span className="block font-body text-[14px] font-semibold text-soft">
                        {admin.headline ?? ''}
                      </span>
                    </span>
                  </span>

                  {isSelf && (
                    <span className="inline-block shrink-0 rounded-full border-[2.5px] border-ink bg-gold px-3.5 py-[5px] font-body text-[13.5px] font-extrabold">
                      {t('you')}
                    </span>
                  )}
                  {admin.rating && <StatusBadge shape="pill" rating={badgeKey(admin.rating)} />}

                  <Button
                    variant="destructive"
                    effect="flat"
                    disabled={isSelf}
                    title={isSelf ? t('demoteDisabledTitle') : undefined}
                    onClick={() => handleDemote(admin)}
                    className={btnSm}
                  >
                    {t('demote')}
                  </Button>
                </div>
              )
            })}
        </div>
      </section>

      <section className={cardClass}>
        <h2 className={cardTitleClass}>
          <span className="size-[38px] shrink-0">
            <Image src={CirclesIcon} alt="" className="size-full" />
          </span>
          {t('promoteTitle')}
        </h2>
        <p className={cardSubClass}>{t('promoteDescription')}</p>
        <div className="mt-[18px]">
          {promotable.map((entry, index) => {
            const name = entry.name ?? ''

            return (
              <div key={entry.membershipId} className={rowClass}>
                <span className="flex min-w-[210px] flex-1 items-center gap-3">
                  <Avatar
                    color={avatarColorProp(index + admins.length)}
                    className="size-[52px] shadow-[2px_2px_0]"
                  >
                    <AvatarFallback className="text-[22px]/[1]">{name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span>
                    <b className="block font-display text-[21px]/[1.2] font-normal">
                      <Link
                        href={`/member/${entry.accountId}`}
                        className="text-inherit no-underline transition-colors hover:text-blue"
                      >
                        {name}
                      </Link>
                    </b>
                    <span className="block font-body text-[14px] font-semibold text-soft">
                      {t('memberMeta', {
                        role: entry.headline ?? '',
                        count: number(entry.serviceMetrics?.completedServices ?? 0),
                      })}
                    </span>
                  </span>
                </span>

                {entry.rating && <StatusBadge shape="pill" rating={badgeKey(entry.rating)} />}

                <Button
                  onClick={() => handlePromote(entry)}
                  className="h-auto px-5 py-[9px] text-[15px]"
                >
                  {t('promote')}
                </Button>
              </div>
            )
          })}
        </div>
      </section>

      <div className="mt-6 flex items-center gap-4 rounded-panel border-3 border-ink bg-gold p-[20px_24px] shadow-[6px_6px_0] shadow-ink">
        <span className="flex size-11 shrink-0 items-center justify-center">
          <Image src={HandIcon} alt="" className="h-auto max-h-full w-auto max-w-full" />
        </span>
        <p className="min-w-[200px] flex-1 font-body text-[16px]/[1.9] font-semibold">
          <b className="font-display text-[18px]">{t('note.title')}</b> {t('note.body')}
        </p>
      </div>
    </div>
  )
}

export default function AdminsPage() {
  return (
    <RoleRouteGuard roles={['org_admin']}>
      <AdminsContent />
    </RoleRouteGuard>
  )
}
