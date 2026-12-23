import { describe, expect, it } from 'vitest'
import { createAlaeshRequestSchema } from './alaesh-schema'
import { createNamliyaRequestSchema } from './namliya-request-schema'
import { createPostResourceSchema } from './post-resource-schema'
import { createPostServiceSchema } from './post-service-schema'

const alaesh = createAlaeshRequestSchema({
  titleRequired: 'title',
  titleMin: 'titleMin',
  descriptionRequired: 'description',
  descriptionMin: 'descriptionMin',
  categoryRequired: 'category',
  marketRequired: 'market',
  timeframeRequired: 'timeframe',
  timeframeInvalid: 'timeframeInvalid',
  timeframeToAfterFrom: 'toAfterFrom',
  positiveNumber: 'positive',
})

const namliya = createNamliyaRequestSchema({
  durationRequired: 'duration',
  alternativeDateOrder: 'alternativeDateOrder',
})

const service = createPostServiceSchema({
  titleRequired: 'titleRequired',
  titleMin: 'titleMin',
  categoryRequired: 'categoryRequired',
  memberRequired: 'memberRequired',
  durationRangeInvalid: 'durationRangeInvalid',
})

const resource = createPostResourceSchema({
  titleRequired: 'titleRequired',
  titleMin: 'titleMin',
  categoryRequired: 'categoryRequired',
  durationRangeInvalid: 'durationRangeInvalid',
})

describe('date/time form schemas', () => {
  it('rejects an Alaesh timeframe with an invalid date', () => {
    const base = {
      kind: 'human',
      title: 'Design request',
      description: 'A sufficiently long description',
      category: 'design',
      market: 'namliya',
      timeframeMode: 'fixed',
      hours: 2,
      rate: 2,
      resourceValue: 0,
    }
    const result = alaesh.safeParse({
      ...base,
      timeframeFrom: 'not-a-date',
      timeframeTo: '2026-09-10',
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(['timeframeFrom'])
    expect(
      alaesh.safeParse({
        ...base,
        timeframeFrom: '2026-09-10',
        timeframeTo: '2026-09-15',
      }).success,
    ).toBe(true)
  })

  it('requires both Alaesh dates when the timeframe is fixed', () => {
    const result = alaesh.safeParse({
      kind: 'human',
      title: 'Design request',
      description: 'A sufficiently long description',
      category: 'design',
      market: 'namliya',
      timeframeMode: 'fixed',
      timeframeFrom: '',
      timeframeTo: '',
      hours: 2,
      rate: 2,
      resourceValue: 0,
    })
    expect(result.success).toBe(false)
  })

  it('rejects a Namliya alternative date before the preferred date', () => {
    const result = namliya.safeParse({
      unit: 'hours',
      duration: '6',
      preferredDate: '2026-09-15',
      alternativeDate: '2026-09-10',
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(['alternativeDate'])
  })

  it('rejects a service offer date range that ends before it starts', () => {
    const result = service.safeParse({
      title: 'Video recording',
      description: 'Event coverage',
      category: 'video',
      pricingType: 'free',
      duration: 'specific',
      specificDuration: '3',
      from: '2026-09-20',
      to: '2026-09-10',
      member: 'member-1',
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(['to'])
  })

  it('rejects a resource offer date range that ends before it starts', () => {
    const result = resource.safeParse({
      images: ['image'],
      title: 'Camera',
      description: 'Cinema camera',
      category: 'equipment',
      pricingType: 'free',
      duration: 'specific',
      specificDuration: '3',
      from: '2026-09-20',
      to: '2026-09-10',
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(['to'])
  })
})
