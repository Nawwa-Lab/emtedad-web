'use client'
import { useUser } from '@/contexts/UserContext'
import { workspaceApi } from '@/services/workspace/api'
import { useEffect, useState, useTransition } from 'react'

export type MemberOption = { value: string; label: string }

export function useTeamMembers(): { members: MemberOption[]; loading: boolean } {
  const { user } = useUser()
  const orgId = user?.org?.organizationId
  const [members, setMembers] = useState<MemberOption[]>([])
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    if (!orgId) return
    startTransition(async () => {
      try {
        const res = await workspaceApi.getTeam(orgId)
        const items = (res.data?.items ?? []).map((m) => {
          const name = m.name ?? m.accountId
          const label = m.headline ? `${name} — ${m.headline}` : name
          return { value: m.accountId, label }
        })
        setMembers(items)
      } catch {
        // keep empty — form still works, user just can't pick a member
      }
    })
  }, [orgId])

  return { members, loading: isPending }
}
