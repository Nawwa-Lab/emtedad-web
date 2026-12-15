'use client'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import LanternIcon from '@/icons/lantern.svg'
import { useRouter } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import Image from 'next/image'

export function NotFoundDialog() {
  const t = useTranslations('notFound')
  const router = useRouter()

  return (
    <Dialog open modal>
      <DialogContent showCloseButton={false}>
        <div className="text-center">
          <span className="mx-auto grid size-20 place-items-center rounded-full border-3 border-ink bg-gold shadow-[4px_4px_0] shadow-ink">
            <Image src={LanternIcon} alt="" className="size-10" />
          </span>
          <p className="mt-5 font-body text-[13px] font-extrabold tracking-[0.18em] text-soft uppercase">
            {t('eyebrow')}
          </p>
          <DialogTitle className="mt-2 pe-0">{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
          <Button onClick={() => router.back()} className="h-auto min-w-55 px-6 py-3 text-[16px]">
            {t('goBack')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
