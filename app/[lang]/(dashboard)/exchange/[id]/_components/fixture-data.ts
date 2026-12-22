export type OrgKey = 'halaqa' | 'mishkaa'

export type Amendment = {
  id: string
  row: string
  oldValue: string
  newValue: string
}

export const fixtureAgreement = {
  conversationId: 'halqa',
  proposer: { org: 'halaqa' as OrgKey, profileHref: '/organization/halqa' },
}

export const fixtureAmendments: Amendment[] = [
  { id: 'amd1', row: 'milestones', oldValue: 'milestones', newValue: 'milestonesProposed' },
  { id: 'amd2', row: 'deliverables', oldValue: 'deliverables', newValue: 'deliverablesProposed' },
]
