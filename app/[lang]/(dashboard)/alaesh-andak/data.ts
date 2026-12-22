export function calculateRequestValue(
  kind: 'human' | 'resource',
  hours: number,
  rate: number,
  resourceValue: number,
) {
  return kind === 'human' ? hours * rate : resourceValue
}
