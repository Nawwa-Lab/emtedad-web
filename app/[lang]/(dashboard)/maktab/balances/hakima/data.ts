export type Pool = {
  id: 'contribution' | 'reach' | 'quality'
  sharePercent: number
  amount: number
  fill: number
}

export type CycleRow = {
  id: string
  state: 'running' | 'partial' | 'full'
  voted?: number
  votes?: number
  withSurvey?: boolean
  tagKey: 'ongoing' | 'decayed' | 'thirty' | 'preserved'
  tagTone: 'ok' | 'warn'
  amount: number | null
}

export const hakimaDetails = {
  period: '2026-08-01',
  balance: 1485,
  sharePercent: 3.2,
  circulating: 46200,
  maxSharePercent: 10,
  decayPercent: 0.5,
  maxDecayPercent: 5,
  cycle: 11,
  cycleBonus: 30,
  pools: [
    { id: 'contribution', sharePercent: 50, amount: 743, fill: 100 },
    { id: 'reach', sharePercent: 25, amount: 386, fill: 52 },
    { id: 'quality', sharePercent: 25, amount: 356, fill: 48 },
  ] satisfies Pool[],
  cycles: [
    {
      id: '12',
      state: 'running',
      voted: 5,
      votes: 8,
      tagKey: 'ongoing',
      tagTone: 'ok',
      amount: null,
    },
    {
      id: '11',
      state: 'partial',
      voted: 4,
      votes: 7,
      tagKey: 'decayed',
      tagTone: 'warn',
      amount: -7,
    },
    { id: '10', state: 'full', withSurvey: true, tagKey: 'thirty', tagTone: 'ok', amount: 0 },
    { id: '9', state: 'full', tagKey: 'preserved', tagTone: 'ok', amount: 0 },
  ] satisfies CycleRow[],
}
