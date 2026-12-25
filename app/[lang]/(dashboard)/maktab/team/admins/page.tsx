import { UnauthorizedDialog } from '@/components/UnauthorizedDialog'
import { getCurrentUser } from '@/services/auth/server'
import { workspaceServerApi } from '@/services/workspace/server'
import { AdminsView } from './view'

export default async function AdminsPage() {
  const { account } = await getCurrentUser()
  if (account.role !== 'org_admin' || !account.org) return <UnauthorizedDialog />

  const { organizationId, legalName } = account.org
  const [admins, team] = await Promise.all([
    workspaceServerApi.getAdmins(organizationId),
    workspaceServerApi.getTeam(organizationId),
  ])

  return (
    <AdminsView
      organizationId={organizationId}
      organization={legalName}
      currentUserId={account.uuid}
      admins={admins.data.items}
      allMembers={team.data.items}
    />
  )
}
