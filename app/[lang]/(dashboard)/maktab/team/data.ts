export type TeamMemberId = 'mona' | 'sara' | 'omar' | 'salma' | 'tarek'

export type TeamMember = {
  id: TeamMemberId
  admin: boolean
  avatarColor: 'red' | 'gold' | 'blue'
  badge: 'elite' | 'pro'
  services: number
  capUsed: number
  capLimit: number
}

export const teamMembers: TeamMember[] = [
  {
    id: 'mona',
    admin: true,
    avatarColor: 'red',
    badge: 'elite',
    services: 12,
    capUsed: 80,
    capLimit: 80,
  },
  {
    id: 'sara',
    admin: false,
    avatarColor: 'gold',
    badge: 'elite',
    services: 9,
    capUsed: 75,
    capLimit: 80,
  },
  {
    id: 'omar',
    admin: false,
    avatarColor: 'blue',
    badge: 'pro',
    services: 10,
    capUsed: 65,
    capLimit: 80,
  },
  {
    id: 'salma',
    admin: false,
    avatarColor: 'gold',
    badge: 'pro',
    services: 6,
    capUsed: 50,
    capLimit: 80,
  },
  {
    id: 'tarek',
    admin: false,
    avatarColor: 'blue',
    badge: 'pro',
    services: 7,
    capUsed: 45,
    capLimit: 80,
  },
]

export const teamCounts = {
  members: teamMembers.length,
  admins: 2,
  assignments: 4,
  drafts: 2,
}
