'use client'
import { QuickAction } from '@/components/QuickAction'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { useUser } from '@/contexts/UserContext'
import { canSwitchContext } from '@/lib/utils/context'
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'
import { Link, usePathname, useRouter } from '@/i18n/navigation'
import LogoIcon from '@/icons/star.svg'
import { searchApi } from '@/services/search/api'
import type { SearchResultItem } from '@/services/search/types'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { useParams, useSearchParams } from 'next/navigation'
import { useCallback, useRef, useState } from 'react'
import { MessagesBell } from './MessagesBell'
import { NotificationBell } from './NotificationBell'
import { Button, buttonVariants } from './ui/button'

export function Header() {
  const t = useTranslations('header')
  const { user } = useUser()
  const router = useRouter()
  const pathname = usePathname()
  const params = useParams<{ term?: string }>()
  const searchParams = useSearchParams()
  const [searchTerm, setSearchTerm] = useState(() => {
    if (typeof params.term === 'string') {
      try {
        return decodeURIComponent(params.term)
      } catch {
        return params.term
      }
    }
    return ''
  })

  const query = searchParams.toString()
  const returnTo = query ? `${pathname}?${query}` : pathname
  const showContextSwitch = user && canSwitchContext(user.role)
  let currentTerm = ''

  if (typeof params.term === 'string') {
    try {
      currentTerm = decodeURIComponent(params.term)
    } catch {
      currentTerm = params.term
    }
  }

  const [suggestions, setSuggestions] = useState<SearchResultItem[]>([])
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const blurTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const fetcher = useCallback(
    (q: string, signal: AbortSignal) =>
      searchApi.search({ q, limit: 5, signal }).then((res) => res.data?.items ?? []),
    [],
  )
  const onResult = useCallback((items: SearchResultItem[]) => {
    setSuggestions(items)
    setShowDropdown(items.length > 0)
  }, [])
  const { search, loading: typeaheadLoading } = useDebouncedSearch(fetcher, onResult, 400)

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.trim()
    if (value.length >= 2) {
      setSearchTerm(value)
      search(value)
    } else {
      setSuggestions([])
      setShowDropdown(false)
    }
  }

  const handleBlur = () => {
    blurTimeoutRef.current = setTimeout(() => setShowDropdown(false), 200)
  }
  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current)
    if (suggestions.length > 0 && e.target.value.trim().length >= 2) setShowDropdown(true)
  }

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = new FormData(event.currentTarget).get('query')?.toString().trim()
    if (!value) return
    setShowDropdown(false)
    router.push(`/search/${encodeURIComponent(value)}/all`)
  }

  const navigateToResult = (href: string) => {
    setShowDropdown(false)
    router.push(href)
  }

  return (
    <header className="sticky top-0 z-20 flex shrink-0 items-center gap-4 border-b-[3px] border-ink bg-surface px-6 py-3 max-[820px]:flex-wrap max-[820px]:px-4">
      <div className="font-display flex flex-row gap-3 justify-center items-center font-bold text-xl text-red decoration-0">
        <Image src={LogoIcon} alt={t('logo')} className="size-10" />
        <span>{t('logo')}</span>
      </div>
      <div className="relative w-[min(420px,32vw)] flex-1 max-[820px]:order-last max-[820px]:w-full max-[820px]:basis-full">
        <form role="search" onSubmit={submitSearch}>
          <Input
            key={currentTerm}
            name="query"
            className="w-full rounded-full px-5 py-2.5 text-[15px]!"
            type="search"
            required
            autoComplete="off"
            defaultValue={currentTerm}
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchAriaLabel')}
            onChange={handleInput}
            onBlur={handleBlur}
            onFocus={handleFocus}
          />
        </form>
        {showDropdown && (
          <div
            ref={dropdownRef}
            className="absolute overflow-hidden top-full z-30 mt-1.5 w-full rounded-card border-[2.5px] border-ink bg-surface shadow-[5px_5px_0] shadow-ink"
            role="listbox"
          >
            {typeaheadLoading && suggestions.length === 0 ? (
              <div className="flex justify-center py-4">
                <div className="size-5 animate-spin rounded-full border-2 border-ink/20 border-t-ink" />
              </div>
            ) : (
              suggestions.map((item, index) => (
                <>
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={false}
                    className="flex w-full items-center gap-3 border-b border-ink/10 px-4 py-3 text-start transition-colors last:border-0 hover:bg-paper cursor-pointer"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => navigateToResult(item.href)}
                  >
                    {item.provider && (
                      <span className="grid size-8 shrink-0 place-items-center rounded-full border-[2px] border-ink bg-gold font-display text-sm/[1] text-ink">
                        {item.provider.name.charAt(0)}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-body text-[14px] font-bold text-ink">
                        {item.title}
                      </p>
                      {item.provider && (
                        <p className="truncate font-body text-[12px] text-soft">
                          {item.provider.name}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 font-body text-[11px] font-bold text-ink">
                      {item.type === 'namlya'
                        ? t('typeaheadNamlya')
                        : item.type === 'khalli'
                          ? t('typeaheadKhalli')
                          : t('typeaheadRequest')}
                    </span>
                  </button>
                  {index === suggestions.length - 1 && (
                    <>
                      <hr className="border-ink/10" />
                      <Link
                        href={`/search/${encodeURIComponent(searchTerm)}/all`}
                        className="block font-body p-4 text-center text-sm font-medium text-ink hover:bg-paper"
                      >
                        {t('viewAllResults')}
                      </Link>
                    </>
                  )}
                </>
              ))
            )}
          </div>
        )}
      </div>
      <div className="flex-1"></div>
      {user?.role === 'community_member' ||
      ((user?.role === 'org_admin' || user?.role === 'team_worker') &&
        user.activeContext === 'community') ? (
        <Link
          href="/khalli-khales/offers/create"
          className={buttonVariants({ className: 'h-auto px-5 py-2.5 text-[15px]' })}
        >
          {t('addFavour')}
        </Link>
      ) : user?.role === 'emtedad_admin' ? (
        <Link
          href="/maktab/announcements#new"
          className={buttonVariants({ className: 'h-auto px-5 py-2.5 text-[15px]' })}
        >
          {t('newAnnouncement')}
        </Link>
      ) : (
        <QuickAction />
      )}
      <MessagesBell />
      <NotificationBell />
      <div className="flex items-center h-full gap-2.5">
        {showContextSwitch && (
          <span className="flex items-center gap-2 border-[2.5px] border-ink text-sm font-body font-bold text-line-soft bg-gold rounded-full p-2">
            <span className="whitespace-nowrap text-ink">
              {user.activeContext === 'org' ? t('contextLabel') : t('communityContextLabel')}
            </span>
            <Link href={`/context-selection?redirect=${encodeURIComponent(returnTo)}`}>
              <Button
                variant="outline"
                effect="flat"
                size="sm"
                shape="round"
                className="bg-surface hover:bg-red hover:text-surface"
              >
                {t('switchContext')}
              </Button>
            </Link>
          </span>
        )}
        <Link href={`/member/${user?.uuid}`}>
          <Avatar color="red" isAnimated>
            <AvatarImage src={user?.profilePhotoUrl ?? ''} />
            <AvatarFallback>{user?.first?.charAt(0)}</AvatarFallback>
          </Avatar>
        </Link>
      </div>
    </header>
  )
}
