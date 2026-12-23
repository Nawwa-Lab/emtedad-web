'use client'
import { StatusBadge, type Rating } from '@/components/StatusBadge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card } from '@/components/ui/card'
import { useUser } from '@/contexts/UserContext'
import { useFavouriteToggle } from '@/hooks/useFavouriteToggle'
import { Link } from '@/i18n/navigation'
import { cn } from 'cn'
import { Heart, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { Toggle } from './ui/toggle'

export type RatingInput = {
  status: 'rated' | 'unrated'
  badge: 'basic' | 'pro' | 'elite' | null
} | null

type ProviderInfo = {
  name: string
  initial?: string
  imageSrc?: string
  profileHref?: string
  profileLabel?: string
}

type SatisfactionInfo = {
  title: string
  subtitle?: string
  badge?: Rating | null
  /** Where the satisfaction badge links to — the org's satisfaction index page. */
  href?: string
  badgeClassName?: string
}

type MemberInfo = {
  name: string
  role?: string
  initial?: string
  imageSrc?: string
  href: string
  badge?: Rating | null
}

type NoteInfo = {
  title: string
  subtitle?: string
}

type RequestAction = {
  label: string
  href?: string
  onClick?: () => void
  loading?: boolean
  variant?: 'primary' | 'ghost'
}

type SaveAction = {
  label: string
  savedLabel?: string
  showIcon?: boolean
  defaultSaved?: boolean
  className?: string
  /**
   * When set, the save toggle calls the favourites API. Pair with
   * `initialSaved` so an already-saved offer starts pressed.
   */
  offerId?: string
  initialSaved?: boolean
}

interface ProviderRequestCardProps {
  provider?: ProviderInfo
  satisfaction?: SatisfactionInfo
  note?: NoteInfo
  member?: MemberInfo
  request?: RequestAction
  save?: SaveAction
  actionsClassName?: string
  className?: string
  /** Rating of the organization behind `satisfaction`. When set, it supersedes `satisfaction.badge`. */
  rating?: RatingInput
  /** Rating of the member behind `member`. When set, it supersedes `member.badge`. */
  assignedWorkerRating?: RatingInput
  /** The provider organization's ID — when it matches the current user's org, save is hidden. */
  providerOrgId?: string
}

const firstLetter = (text: string) => Array.from(text.trim())[0] ?? '-'

// px is smaller on phones, and min-w is lower so two buttons can share a row on ~360px screens
const requestStyles =
  'flex-1 text-center min-w-32 sm:min-w-37.5 text-[16px] sm:text-[17px] py-3.25 px-4 sm:px-6 bg-red text-surface border-[2.5px] border-ink rounded-[999px] font-body font-extrabold cursor-pointer shadow-ink shadow-[4px_4px_0] inline-block transition-[transform,box-shadow] duration-100 hover:translate-[1px_1px] hover:shadow-[2px_2px_0] active:shadow-none active:translate-[4px_4px]'

const rowStyles =
  'flex items-center gap-3 sm:gap-3.5 mb-4 py-3.5 px-0 border-t-[2.5px] border-dashed border-soft first:border-t-0 first:pt-0'

export function ProviderRequestCard({
  provider,
  satisfaction,
  note,
  member,
  request,
  save,
  actionsClassName,
  className,
  rating,
  assignedWorkerRating,
  providerOrgId,
}: ProviderRequestCardProps) {
  const { user } = useUser()
  const isSameOrg = Boolean(providerOrgId && user?.org?.organizationId === providerOrgId)
  const effectiveSave = isSameOrg ? undefined : save
  const [localSaved, setLocalSaved] = useState(effectiveSave?.defaultSaved ?? false)
  const favouriteToggle = useFavouriteToggle({
    offerId: effectiveSave?.offerId ?? '',
    initialSaved: effectiveSave?.initialSaved,
  })
  const wiredToApi = Boolean(effectiveSave?.offerId)
  const saved = wiredToApi ? favouriteToggle.saved : localSaved
  const savePending = wiredToApi && favouriteToggle.pending
  const hasActions = Boolean(request || effectiveSave)

  const resolveRating = (r: RatingInput, fallback?: Rating | null): Rating | null | undefined => {
    if (r === undefined) return fallback
    if (r === null) return fallback
    if (r.status === 'unrated') return 'unrated'
    return r.badge ?? fallback
  }

  const satisfactionRating =
    rating !== undefined ? resolveRating(rating, satisfaction?.badge) : satisfaction?.badge
  const memberRating =
    assignedWorkerRating !== undefined
      ? resolveRating(assignedWorkerRating, member?.badge)
      : member?.badge

  // The satisfaction badge is always a link to the org's satisfaction index page.
  // Prefer an explicit href; otherwise derive from the provider's profile href.
  const satisfactionHref =
    satisfaction?.href ??
    (provider?.profileHref ? `${provider.profileHref}/satisfaction` : undefined)

  return (
    <Card className={cn('min-w-0', className)}>
      {/* Provider header */}
      {provider && (
        <div className="flex items-center gap-3 sm:gap-3.5 mb-4">
          <Avatar className="size-13 sm:size-15 shrink-0 rounded-2xl bg-gold">
            {provider.imageSrc && <AvatarImage src={provider.imageSrc} alt="" />}
            <AvatarFallback className="text-[22px] sm:text-[26px] font-display grid place-items-center text-ink">
              {provider.initial ?? firstLetter(provider.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="font-display text-[21px] sm:text-[24px] leading-[1.2] wrap-break-word">
              {provider.name}
            </div>
            {provider.profileHref && provider.profileLabel && (
              <Link
                href={provider.profileHref}
                className="inline-block font-bold text-[14px] text-blue border-b-[2.5px] border-blue"
              >
                {provider.profileLabel}
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Satisfaction row */}
      {satisfaction && (
        <div className={rowStyles}>
          <div className="min-w-0 flex-1">
            <div className="font-display text-[18px] sm:text-[20px] leading-tight wrap-break-word">
              {satisfaction.title}
            </div>
            {satisfaction.subtitle && (
              <p className="font-semibold font-body text-[13px] sm:text-[14px] text-soft wrap-break-word">
                {satisfaction.subtitle}
              </p>
            )}
          </div>

          {satisfactionRating && satisfactionHref && (
            <Link href={satisfactionHref} className="shrink-0">
              <StatusBadge
                rating={satisfactionRating}
                shape="pill"
                className={cn(satisfaction.badgeClassName)}
              />
            </Link>
          )}
        </div>
      )}

      {/* Note row */}
      {note && (
        <div className={rowStyles}>
          <div className="min-w-0 flex-1">
            <div className="font-display text-[18px] sm:text-[20px] leading-tight wrap-break-word">
              {note.title}
            </div>
            {note.subtitle && (
              <p className="font-semibold font-body text-[13px] sm:text-[14px] text-soft wrap-break-word">
                {note.subtitle}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Member row */}
      {member && (
        <div className={rowStyles}>
          <Avatar className="size-11 sm:size-12 shrink-0 rounded-[50%] bg-blue">
            {member.imageSrc && <AvatarImage src={member.imageSrc} alt="" />}
            <AvatarFallback className="text-[19px] sm:text-[21px] font-display grid place-items-center text-surface">
              {member.initial ?? firstLetter(member.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <Link
              href={member.href}
              className="font-display text-[18px] sm:text-[20px] leading-tight hover:text-blue cursor-pointer wrap-break-word"
            >
              {member.name}
            </Link>
            {member.role && (
              <p className="font-semibold font-body text-[13px] sm:text-[14px] text-soft wrap-break-word">
                {member.role}
              </p>
            )}
          </div>
          {memberRating && (
            <StatusBadge rating={memberRating} shape="pill" className="text-ink! shrink-0" />
          )}
        </div>
      )}

      {/* Actions: flex-wrap so the buttons stack when there isn't room for both */}
      {hasActions && (
        <div
          className={cn(
            'flex flex-wrap font-body gap-3 mt-5 pt-5 border-t-[2.5px] border-dashed border-soft first:mt-0 first:border-t-0 first:pt-0',
            actionsClassName,
          )}
        >
          {request &&
            (request.onClick ? (
              <button
                type="button"
                onClick={request.onClick}
                disabled={request.loading}
                className={cn(
                  requestStyles,
                  request.variant === 'ghost' &&
                    'bg-surface text-ink shadow-[3px_3px_0] hover:bg-gold',
                  request.loading && 'opacity-60 pointer-events-none',
                )}
              >
                {request.label}
              </button>
            ) : (
              <Link
                href={request.href ?? '#'}
                className={cn(
                  requestStyles,
                  request.variant === 'ghost' &&
                    'bg-surface text-ink shadow-[3px_3px_0] hover:bg-gold',
                )}
              >
                {request.label}
              </Link>
            ))}

          {effectiveSave && (
            <Toggle
              pressed={saved}
              onPressedChange={wiredToApi ? favouriteToggle.toggle : setLocalSaved}
              disabled={savePending}
              aria-label={effectiveSave.label}
              className={cn(
                'flex-1 min-w-32 sm:min-w-37.5 h-auto py-3.25 px-4 sm:px-6 text-[16px] sm:text-[17px] font-extrabold font-body',
                saved ? 'bg-red text-white hover:bg-red hover:text-white' : 'hover:bg-gold',
                effectiveSave.className,
              )}
            >
              {saved && effectiveSave.savedLabel ? effectiveSave.savedLabel : effectiveSave.label}
              {savePending ? (
                <Loader2 className="size-5 animate-spin" />
              ) : (
                effectiveSave.showIcon !== false && (
                  <Heart className={cn('size-5', saved && 'fill-current')} />
                )
              )}
            </Toggle>
          )}
        </div>
      )}
    </Card>
  )
}
