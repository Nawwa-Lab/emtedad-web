'use client'
import { useUser } from '@/contexts/UserContext'
import { workspaceApi } from '@/services/workspace/api'
import type { TeamResponse } from '@/services/workspace/types'
import { useQuery } from '@tanstack/react-query'

export type MemberOption = { value: string; label: string }

const NO_MEMBERS: MemberOption[] = []

const toOptions = (team: TeamResponse): MemberOption[] =>
  (team.data?.items ?? []).map((member) => {
    const name = member.name ?? member.accountId
    const label = member.headline ? `${name} — ${member.headline}` : name
    return { value: member.accountId, label }
  })

/** If the list fails to load it stays empty, and forms still work without picking a member. */
export function useTeamMembers(): { members: MemberOption[]; loading: boolean } {
  const { user } = useUser()
  const orgId = user?.org?.organizationId
  const { data = NO_MEMBERS, isLoading } = useQuery({
    queryKey: ['organizations', orgId, 'team'],
    queryFn: () => workspaceApi.getTeam(orgId!),
    enabled: Boolean(orgId),
    select: toOptions,
  })

  return { members: data, loading: isLoading }
}
