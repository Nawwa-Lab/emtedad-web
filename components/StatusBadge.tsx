import StarIcon from '@/icons/star.svg'
import type { Badge } from '@/services/members/types'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import type { HTMLAttributes } from 'react'

/**
 * The four seal states a rating can produce in the UI:
 * `basic` / `pro` / `elite` are earned seals; `unrated` is the placeholder shown
 * before the network has rated the subject. `null` / `undefined` is treated as
 * `unrated`.
 */
export type Rating = Badge | 'unrated'

// Background/border treatment for each seal as drawn in the designs.
// `unrated` keeps the basic dashed shape but is dimmed and inert, so it reads
// as a placeholder rather than an earned seal.
const SEAL_CLASSES: Record<Rating, string> = {
  basic: 'border-dashed bg-transparent text-soft',
  pro: 'bg-surface',
  elite: 'bg-gold',
  unrated: 'border-dashed bg-transparent text-soft opacity-60 cursor-default',
}

const statusBadgeVariants = cva(
  'rounded-full inline-flex items-center justify-center font-display shrink-0 whitespace-nowrap bg-gold border-2 border-ink text-ink',
  {
    variants: {
      shape: {
        circle: 'text-ink ratio-1',
        pill: 'ratio-1.5',
      },
      size: {
        default: 'text-[14px] w-13',
        small: 'text-[9px] w-5',
        lg: 'text-[26px] w-26',
      },
    },
    compoundVariants: [
      { shape: 'circle', size: 'default', class: 'w-13 h-13 font-bold text-[14px]' },
      {
        shape: 'pill',
        size: 'default',
        class: 'w-auto h-auto gap-1.5 py-[3px] ps-[13px] pe-2 font-normal text-[15px]',
      },
      { shape: 'circle', size: 'small', class: 'w-5 h-5 font-bold text-[9px]' },
      { shape: 'pill', size: 'small', class: 'gap-1 py-0.5 px-2 font-semibold text-[9px]' },
    ],
    defaultVariants: {
      shape: 'circle',
      size: 'default',
    },
  },
)

interface StatusBadgeProps
  extends
    Omit<HTMLAttributes<HTMLDivElement>, 'children'>,
    VariantProps<typeof statusBadgeVariants> {
  /**
   * The subject's rating. One of four states: `'basic' | 'pro' | 'elite' | 'unrated'`.
   * `null` / `undefined` is treated as `'unrated'`.
   * The seal style and the displayed label are both derived from this value
   * (label looked up under `global.badges.<rating>`).
   */
  rating?: Rating | null
}

export function StatusBadge({
  shape = 'circle',
  size = 'default',
  rating,
  className,
  ...props
}: StatusBadgeProps) {
  const tBadges = useTranslations('global.badges')
  const resolved: Rating = rating ?? 'unrated'
  const isUnrated = resolved === 'unrated'

  const fullLabel = tBadges(resolved)

  // Circles are too tight for a full label, so show only the first character
  // (Array.from keeps Arabic/multi-byte characters from being cut mid-glyph).
  const displayLabel = shape === 'circle' ? Array.from(fullLabel).slice(0, 1).join('') : fullLabel

  return (
    <div
      aria-disabled={isUnrated || undefined}
      className={cn(
        'flex gap-2',
        statusBadgeVariants({ shape, size }),
        SEAL_CLASSES[resolved],
        className,
      )}
      {...props}
    >
      {shape === 'pill' && !isUnrated && (
        <Image src={StarIcon} alt="" width={19} height={19} className="w-4.75 h-4.75 shrink-0" />
      )}
      {displayLabel}
    </div>
  )
}
