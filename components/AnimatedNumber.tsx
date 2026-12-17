'use client'

import { formatNumber } from '@/lib/utils'
import { useLocale } from 'next-intl'
import { useEffect, useRef, useState } from 'react'

/**
 * Counts a balance up from zero the first time it scrolls into view, matching
 * the animated figures in the office designs.
 */
export function AnimatedNumber({
  value,
  className,
  duration = 950,
}: {
  value: number
  className?: string
  duration?: number
}) {
  const locale = useLocale()
  const ref = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState(0)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const timer = window.setTimeout(() => setShown(value), 0)
      return () => window.clearTimeout(timer)
    }

    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setShown(Math.round(value * eased))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          frame = requestAnimationFrame(tick)
          observer.disconnect()
        }),
      { threshold: 0.3 },
    )
    observer.observe(node)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [duration, value])

  return (
    <span ref={ref} className={className}>
      {formatNumber(shown, { locale, useGrouping: true })}
    </span>
  )
}
