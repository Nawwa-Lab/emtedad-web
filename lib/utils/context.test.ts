import { describe, expect, it } from 'vitest'
import { getReturnTo, isPathAllowedInContext, officeHref } from './context'

describe('context routes', () => {
  it('keeps shared routes and rejects routes from the other context', () => {
    expect(isPathAllowedInContext('/khalli-khales/browse', 'org')).toBe(true)
    expect(isPathAllowedInContext('/genny/browse', 'community')).toBe(false)
    expect(isPathAllowedInContext('/shbeik-lbeik/my-wishes', 'org')).toBe(false)
    expect(isPathAllowedInContext('/fahs-mahs', 'org')).toBe(false)
    expect(isPathAllowedInContext('/alaesh-andak/request/create', 'community')).toBe(false)
  })

  it('keeps the admin office pages out of the community context', () => {
    for (const path of ['/maktab/saved', '/maktab/messages', '/maktab/notifications']) {
      expect(isPathAllowedInContext(path, 'org')).toBe(true)
      expect(isPathAllowedInContext(path, 'community')).toBe(false)
    }
    expect(isPathAllowedInContext('/maktab', 'community')).toBe(true)
  })
})

describe('getReturnTo', () => {
  it('keeps same-site paths', () => {
    expect(getReturnTo('/genny/browse?page=2#top')).toBe('/genny/browse?page=2#top')
  })

  it('rejects other sites, loops and malformed values', () => {
    const rejected = [
      '//evil.test',
      '/\\evil.test',
      '/\\',
      'https://evil.test',
      '/context-selection',
    ]
    for (const value of [...rejected, ['/a', '/b'], undefined]) {
      expect(getReturnTo(value)).toBeNull()
    }
  })
})

describe('officeHref', () => {
  it('opens the admin pages only for admins acting for their organization', () => {
    const path = '/maktab/notifications'
    expect(officeHref(path, { role: 'org_admin', activeContext: 'org' })).toBe(path)
    expect(officeHref(path, { role: 'emtedad_admin', activeContext: 'org' })).toBe(path)

    const tab = '/maktab?tab=notifications'
    expect(officeHref(path, { role: 'org_admin', activeContext: 'community' })).toBe(tab)
    expect(officeHref(path, { role: 'team_worker', activeContext: 'org' })).toBe(tab)
    expect(officeHref(path, { role: 'community_member', activeContext: 'community' })).toBe(tab)
  })

  it('leaves other paths alone', () => {
    expect(officeHref('/hakima', { role: 'team_worker', activeContext: 'org' })).toBe('/hakima')
  })
})
