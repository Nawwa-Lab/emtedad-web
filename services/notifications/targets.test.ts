import { describe, expect, it } from 'vitest'

import { notificationTarget } from './targets'
import type { NotificationItem } from './types'

const admin = { role: 'org_admin', activeContext: 'org' } as const
const worker = { role: 'team_worker', activeContext: 'org' } as const
const community = { role: 'community_member', activeContext: 'community' } as const
const platform = { role: 'emtedad_admin', activeContext: 'org' } as const

function item(overrides: Partial<NotificationItem>): NotificationItem {
  return {
    notificationId: 'notification-id',
    type: 'exchange.completed',
    title: null,
    body: null,
    references: {},
    actionUrl: null,
    createdAt: new Date().toISOString(),
    readAt: null,
    ...overrides,
  }
}

describe('notificationTarget', () => {
  it('prefers the backend actionUrl over the type map', () => {
    expect(
      notificationTarget(item({ type: 'exchange.completed', actionUrl: '/custom' }), admin),
    ).toBe('/custom')
  })

  it('routes exchange notifications to the exchange conversation page', () => {
    expect(
      notificationTarget(
        item({
          type: 'exchange.completed',
          references: { exchangeId: 'ex-1' },
        }),
        admin,
      ),
    ).toBe('/exchange/ex-1/conversation')
  })

  it('falls back to offers page when no exchangeId', () => {
    expect(notificationTarget(item({ type: 'exchange.completed' }), admin)).toBe(
      '/namliya/my-offers',
    )
    expect(notificationTarget(item({ type: 'exchange.request.created' }), community)).toBe(
      '/khalli-khales/my-offers',
    )
  })

  it('routes amendment notifications to the agreement page', () => {
    const amendment = item({
      type: 'agreement.amendment.proposed',
      references: { exchangeId: 'ex-2' },
    })
    expect(notificationTarget(amendment, admin)).toBe('/exchange/ex-2/agreement')
  })

  it('routes amendment.edited to the agreement page', () => {
    const edited = item({
      type: 'agreement.amendment.edited',
      references: { exchangeId: 'ex-3' },
    })
    expect(notificationTarget(edited, admin)).toBe('/exchange/ex-3/agreement')
  })

  it('replaces backend conversation links with the exchange page', () => {
    const request = item({
      type: 'exchange.request.created',
      actionUrl: '/conversations/conversation-id',
      references: { exchangeId: 'exchange-id' },
    })
    expect(notificationTarget(request, admin)).toBe('/exchange/exchange-id/conversation')
    expect(notificationTarget(request, community)).toBe('/exchange/exchange-id/conversation')
    expect(notificationTarget(request, worker)).toBe('/namliya/my-offers')
  })

  it('sends platform admins to the announcements workspace', () => {
    expect(notificationTarget(item({ type: 'announcement' }), platform)).toBe(
      '/maktab/announcements',
    )
  })

  it('sends other recipients to the announcement detail page', () => {
    const announcement = item({
      type: 'announcement',
      references: { announcementId: 'announcement-id' },
    })
    expect(notificationTarget(announcement, admin)).toBe('/maktab/announcements/announcement-id')
  })

  it('opens nothing for a non-admin announcement without an id', () => {
    expect(notificationTarget(item({ type: 'announcement' }), admin)).toBeNull()
  })
})
