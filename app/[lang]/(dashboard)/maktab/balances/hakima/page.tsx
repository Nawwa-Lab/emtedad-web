import { UnauthorizedDialog } from '@/components/UnauthorizedDialog'
import { getCurrentUser } from '@/services/auth/server'
import { workspaceServerApi } from '@/services/workspace/server'
import { hakimaDetails } from './data'
import HakimaView from './view'

export default async function HakimaBalancePage() {
  const { account } = await getCurrentUser()
  if (account.role !== 'org_admin') return <UnauthorizedDialog />

  const { data: office } = await workspaceServerApi.getOffice('organization')
  const organization = office?.organization?.name ?? ''

  return (
    <HakimaView
      organization={organization}
      period={hakimaDetails.period}
      balance={hakimaDetails.balance}
      sharePercent={hakimaDetails.sharePercent}
      circulating={hakimaDetails.circulating}
      maxSharePercent={hakimaDetails.maxSharePercent}
      decayPercent={hakimaDetails.decayPercent}
      maxDecayPercent={hakimaDetails.maxDecayPercent}
      cycle={hakimaDetails.cycle}
      cycleBonus={hakimaDetails.cycleBonus}
      pools={hakimaDetails.pools}
      cycles={hakimaDetails.cycles}
    />
  )
}
