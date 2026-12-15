'use client'

import { buttonVariants } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Link } from '@/i18n/navigation'
import KeyIcon from '@/icons/key.svg'
import { useTranslations } from 'next-intl'
import Image from 'next/image'

export function ContextConflictDialog({
  redirect,
  backHref,
}: {
  redirect: string
  backHref: string
}) {
  const t = useTranslations('contextConflict')

  return (
    <Dialog open modal>
      <DialogContent showCloseButton={false}>
        <div className="text-center">
          <span className="mx-auto grid size-20 place-items-center rounded-full border-3 border-ink bg-gold shadow-[4px_4px_0] shadow-ink">
            <Image src={KeyIcon} alt="" className="size-10" />
          </span>
          <DialogTitle className="mt-5 pe-0">{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href={`/context-selection?redirect=${encodeURIComponent(redirect)}`}
              className={buttonVariants({ className: 'h-auto min-w-45 px-6 py-3 text-[16px]' })}
            >
              {t('switchContext')}
            </Link>
            <Link
              href={backHref}
              className={buttonVariants({
                variant: 'outline',
                className: 'h-auto min-w-45 px-6 py-3 text-[16px]',
              })}
            >
              {t('goBack')}
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
