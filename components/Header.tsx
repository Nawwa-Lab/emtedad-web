'use client'
import { QuickAction } from '@/components/QuickAction'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { canSwitchContext, useUser } from '@/contexts/UserContext'
import { Link, usePathname, useRouter } from '@/i18n/navigation'
import LogoIcon from '@/icons/star.svg'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { useParams, useSearchParams } from 'next/navigation'
import { NotificationBell } from './NotificationBell'
import { Button, buttonVariants } from './ui/button'

export function Header() {
  const t = useTranslations('header')
  const { user } = useUser()
  const router = useRouter()
  const pathname = usePathname()
  const params = useParams<{ term?: string }>()
  const searchParams = useSearchParams()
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

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = new FormData(event.currentTarget).get('query')?.toString().trim()
    if (!value) return
    router.push(`/search/${encodeURIComponent(value)}/all`)
  }

  return (
    <header className="sticky top-0 z-20 flex shrink-0 items-center gap-4 border-b-[3px] border-ink bg-surface px-6 py-3 max-[820px]:flex-wrap max-[820px]:px-4">
      <div className="font-display flex flex-row gap-3 justify-center items-center font-bold text-xl text-red decoration-0">
        <Image src={LogoIcon} alt={t('logo')} className="size-10" />
        <span>{t('logo')}</span>
      </div>
      <form
        role="search"
        onSubmit={submitSearch}
        className="w-[min(420px,32vw)] flex-1 max-[820px]:order-last max-[820px]:w-full max-[820px]:basis-full"
      >
        <Input
          key={currentTerm}
          name="query"
          className="w-full rounded-full px-5 py-2.5 text-[15px]!"
          type="search"
          required
          defaultValue={currentTerm}
          placeholder={t('searchPlaceholder')}
          aria-label={t('searchAriaLabel')}
        />
      </form>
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
            <AvatarImage src="https://github.com/shadcn.pngg" />
            <AvatarFallback>{user?.first?.charAt(0)}</AvatarFallback>
          </Avatar>
        </Link>
      </div>
    </header>
  )
}
