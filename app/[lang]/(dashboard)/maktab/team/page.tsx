import { UnauthorizedDialog } from '@/components/UnauthorizedDialog'
import { getCurrentUser } from '@/services/auth/server'
import { workspaceServerApi } from '@/services/workspace/server'
import { TeamView } from './view'

export default async function TeamPage() {
  const { account } = await getCurrentUser()
  if (account.role !== 'org_admin' || !account.org) return <UnauthorizedDialog />

  const { organizationId, legalName } = account.org
  const team = await workspaceServerApi.getTeam(organizationId)

  return (
    <TeamView
      organizationId={organizationId}
      organization={legalName}
      currentUserId={account.uuid}
      members={team.data.items}
    />
  )
}
