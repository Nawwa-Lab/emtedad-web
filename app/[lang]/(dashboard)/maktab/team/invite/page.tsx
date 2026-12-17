'use client'

import { InvitationIssueForm } from '@/components/InvitationIssueForm'
import { MaktabOfficeNav } from '@/components/MaktabOfficeNav'
import { MaktabTeamNav } from '@/components/MaktabTeamNav'
import { RoleRouteGuard } from '@/components/RoleRouteGuard'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { toast } from '@/components/ui/toast'
import { useUser } from '@/contexts/UserContext'
import CirclesIcon from '@/icons/circles.svg'
import TargetIcon from '@/icons/target.svg'
import { formatNumber } from '@/lib/utils'
import { authApi } from '@/services/auth/api'
import type { PendingInvitationItem } from '@/services/auth/types'
import { workspaceApi } from '@/services/workspace/api'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'

function TeamInviteContent() {
  const t = useTranslations('teamInvite')
  const locale = useLocale()
  const { user } = useUser()
  const [invitations, setInvitations] = useState<PendingInvitationItem[]>([])
  const [loading, setLoading] = useState(true)
  const [memberCount, setMemberCount] = useState(0)
  const [adminCount, setAdminCount] = useState(0)
  const organization = user?.org?.legalName ?? ''
  const orgId = user?.org?.organizationId
  const backHref = user?.org ? `/organization/${orgId}` : '/maktab'

  const [now] = useState(() => Date.now())
  function daysLeft(expiresAt: string) {
    return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - now) / 86_400_000))
  }

  const loadData = useCallback(async () => {
    if (!orgId) return
    try {
      const [teamRes, invRes] = await Promise.all([
        workspaceApi.getTeam(orgId),
        authApi.listTeamInvitations(),
      ])
      setMemberCount(teamRes.data.items.length)
      setAdminCount(teamRes.data.items.filter((m) => m.role === 'org_admin').length)
      setInvitations(invRes.items)
    } catch {
      // keep defaults
    } finally {
      setLoading(false)
    }
  }, [orgId])

  useEffect(() => {
    ;(async () => {
      await loadData()
    })()
  }, [loadData])
  const steps = t.raw('steps') as Array<{ title: string; description: string }>

  if (loading) return null

  return (
    <div className="-mx-1.5 -mt-1 -mb-1.5">
      <header className="mb-2 flex flex-wrap items-end gap-5">
        <h1 className="font-display text-[clamp(44px,5.4vw,70px)]/[1] text-ink max-[520px]:text-[40px]">
          {t('title')}
        </h1>
        <p className="pb-2.5 font-body text-[17px] font-medium text-soft">
          {t('description', { organization, count: 5 })}
        </p>
      </header>

      <MaktabOfficeNav active="team" className="mt-5 mb-[22px]" />
      <MaktabTeamNav
        active="invite"
        counts={{
          members: memberCount,
          admins: adminCount,
          assignments: 0,
          drafts: 0,
        }}
      />

      <div className="grid items-start gap-[22px] min-[1001px]:grid-cols-[1.15fr_1fr]">
        <InvitationIssueForm
          kind="member"
          organization={organization}
          backHref={backHref}
          matchTeamDesign
        />

        <div>
          <Card className="mb-6 p-[28px_30px] shadow-[6px_6px_0]">
            <h2 className="flex items-center gap-[13px] font-display text-[29px]/[1.2]">
              <Image src={CirclesIcon} alt="" className="size-[38px] shrink-0" />
              {t('nextTitle')}
            </h2>
            <ol className="mt-5">
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className="relative mb-4 min-h-8 ps-[46px] font-body text-[16px]/[1.95] font-medium text-soft"
                >
                  <span className="absolute start-0 top-0 grid size-8 place-items-center rounded-full border-[2.5px] border-ink bg-red font-display text-[17px]/[1] text-surface shadow-[2px_2px_0] shadow-ink">
                    {formatNumber(index + 1, { locale })}
                  </span>
                  <strong className="block font-display text-[20px]/[1.3] font-normal text-ink">
                    {step.title}
                  </strong>
                  {step.description}
                </li>
              ))}
            </ol>
          </Card>

          <Card className="mb-6 p-[28px_30px] shadow-[6px_6px_0]">
            <h2 className="flex items-center gap-[13px] font-display text-[29px]/[1.2]">
              <Image src={TargetIcon} alt="" className="size-[38px] shrink-0" />
              {t('pendingTitle')}
            </h2>
            <p className="mt-2 font-body text-[16.5px]/[1.95] font-medium text-soft">
              {t('pendingDescription')}
            </p>
            <div className="mt-3.5">
              {invitations.map((invitation) => {
                const remaining = daysLeft(invitation.expiresAt)
                const isPending = invitation.status === 'pending' && remaining > 0
                return (
                  <article
                    key={invitation.invitationId}
                    className="flex flex-wrap items-center gap-3.5 border-b-[2.5px] border-dashed border-ink/25 py-[15px] last:border-0"
                  >
                    <span className="flex min-w-[190px] flex-1 flex-wrap items-center gap-2.5">
                      <strong className="font-display text-[20px]/[1.2] font-normal">
                        {invitation.name}
                      </strong>
                      <span className="font-body font-bold text-soft">·</span>
                      <span
                        className="font-body text-[14.5px]/[1.2] font-semibold text-soft"
                        dir="ltr"
                      >
                        {invitation.email}
                      </span>
                    </span>
                    <span
                      dir="rtl"
                      className={cn(
                        'flex items-center gap-3.5',
                        !isPending && 'max-[520px]:flex-row-reverse',
                      )}
                    >
                      <span
                        className={cn(
                          'shrink-0 rounded-full border-[2.5px] border-ink px-3.5 py-1 font-body text-[13.5px] font-extrabold',
                          isPending ? 'border-dashed bg-surface text-soft' : 'bg-red text-surface',
                        )}
                      >
                        {isPending ? t('daysLeft', { count: remaining }) : t('expired')}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        effect="flat"
                        variant={isPending ? 'destructive' : 'outline'}
                        className="h-auto px-[18px] py-[9px] text-[14.5px]/[18px]"
                        onClick={async () => {
                          try {
                            if (isPending) {
                              await authApi.withdrawTeamInvitation(invitation.invitationId)
                              setInvitations((items) =>
                                items.filter((i) => i.invitationId !== invitation.invitationId),
                              )
                              toast.add({ title: t('withdrawSuccess') })
                            } else {
                              const result = await authApi.resendTeamInvitation(
                                invitation.invitationId,
                              )
                              setInvitations((items) =>
                                items.map((i) =>
                                  i.invitationId === invitation.invitationId
                                    ? {
                                        ...i,
                                        status: 'pending' as const,
                                        expiresAt: result.expiresAt,
                                      }
                                    : i,
                                ),
                              )
                              toast.add({ title: t('resendSuccess') })
                            }
                          } catch {
                            toast.add({ title: t('actionError') })
                          }
                        }}
                      >
                        {t(isPending ? 'withdraw' : 'resend')}
                      </Button>
                    </span>
                  </article>
                )
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default function TeamInvitePage() {
  return (
    <RoleRouteGuard roles={['org_admin']}>
      <TeamInviteContent />
    </RoleRouteGuard>
  )
}
