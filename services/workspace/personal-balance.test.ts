import { describe, expect, it } from 'vitest'

import { personalBalance } from './personal-balance'

describe('personalBalance', () => {
  it('separates this month from allowance spent in advance', () => {
    expect(
      personalBalance({
        spendableAmount: 40,
        reservedAmount: 35,
        monthlyAllowance: [
          { month: '2026-12', used: 25, remaining: 0 },
          { month: '2027-01', used: 25, remaining: 0 },
          { month: '2027-02', used: 10, remaining: 15 },
        ],
      }),
    ).toEqual({ spendable: 40, reserved: 35, allowance: 25, used: 25, remaining: 0, advance: 35 })
  })

  it('reports nothing in advance for an untouched allowance', () => {
    expect(
      personalBalance({
        spendableAmount: 65,
        reservedAmount: 0,
        monthlyAllowance: [
          { month: '2026-12', used: 0, remaining: 25 },
          { month: '2027-01', used: 0, remaining: 25 },
        ],
      }),
    ).toEqual({ spendable: 65, reserved: 0, allowance: 25, used: 0, remaining: 25, advance: 0 })
  })
})
