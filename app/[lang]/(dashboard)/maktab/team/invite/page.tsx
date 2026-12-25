import { UnauthorizedDialog } from '@/components/UnauthorizedDialog'
import { authServerApi, getCurrentUser } from '@/services/auth/server'
import { workspaceServerApi } from '@/services/workspace/server'
import { TeamInviteView } from './view'

export default async function TeamInvitePage() {
  const { account } = await getCurrentUser()
  if (account.role !== 'org_admin' || !account.org) return <UnauthorizedDialog />

  const { organizationId, legalName } = account.org
  const [team, invitations] = await Promise.all([
    workspaceServerApi.getTeam(organizationId),
    authServerApi.listTeamInvitations(),
  ])
  const members = team.data.items

  return (
    <TeamInviteView
      organizationId={organizationId}
      organization={legalName}
      memberCount={members.length}
      adminCount={members.filter((member) => member.role === 'org_admin').length}
      invitations={invitations.items}
    />
  )
}
