'use client'

import { cn } from 'cn'
import { useEffect, useState } from 'react'

/** A bordered progress meter that fills on mount, as in the office designs. */
export function ProgressMeter({
  percent,
  tone = 'gold',
  className,
  trackClassName,
}: {
  percent: number
  tone?: 'gold' | 'inverse'
  className?: string
  trackClassName?: string
}) {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const timer = window.setTimeout(() => setWidth(percent), 30)
    return () => window.clearTimeout(timer)
  }, [percent])

  return (
    <span
      className={cn(
        'block h-4 overflow-hidden rounded-full border-[2.5px] border-ink bg-paper',
        tone === 'inverse' && 'border-surface bg-surface/25',
        className,
      )}
    >
      <i
        className={cn(
          'block h-full bg-gold transition-[width] duration-[1100ms] ease-out',
          trackClassName,
        )}
        style={{ width: `${width}%` }}
      />
    </span>
  )
}
