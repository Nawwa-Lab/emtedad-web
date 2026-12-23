'use client'
import { SubLinks } from '@/components/SubLinks'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Link, useRouter } from '@/i18n/navigation'
import circles from '@/icons/circles.svg'
import keyIcon from '@/icons/key.svg'
import { formatNumber } from '@/lib/utils'
import { namlyaApi, type DraftCard } from '@/services/namlya'
import { useUser } from '@/contexts/UserContext'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useRef, useState, useTransition } from 'react'

export default function DraftsView({ cardContent }: { cardContent: DraftCard[] }) {
  const t = useTranslations('namliyaDrafts')
  const locale = useLocale()
  const router = useRouter()
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const { user } = useUser()
  const isWorker = user?.role === 'team_worker'
  const [rejectTarget, setRejectTarget] = useState<{ id: string; title: string } | null>(null)
  const reasonRef = useRef<HTMLTextAreaElement>(null)

  function runAction(id: string, action: () => Promise<unknown>) {
    setPendingId(id)
    startTransition(async () => {
      try {
        await action()
        router.refresh()
      } finally {
        setPendingId(null)
      }
    })
  }

  function handleRejectSubmit() {
    const reason = reasonRef.current?.value?.trim()
    if (!reason || !rejectTarget) return
    setRejectTarget(null)
    runAction(rejectTarget.id, () => namlyaApi.rejectDraft(rejectTarget.id, reason))
  }

  return (
    <>
      <div className="flex items-end gap-5 mb-2">
        <h1 className="font-display text-[55px] leading-none">{t('title')}</h1>
        <p className="font-medium text-[17px] text-soft pt-2.5 font-body">{t('description')}</p>
      </div>
      <SubLinks
        linkClassName="relative py-3 px-6.5 text-[21px] h-12"
        separatorAfter={0}
        links={[
          { href: '/namliya/service-offers', label: t('link1') },
          { href: '/namliya/my-offers', label: t('link2') },
          { href: '/namliya/my-asks', label: t('link3') },
          { href: '/namliya/drafts', label: t('link4') },
        ]}
      />
      <div className="flex items-center gap-3 mb-4.5 font-semibold text-[16px] text-soft font-body">
        <Image src={circles} alt="" width={30} height={30} />
        <span>
          <b className="font-display text-[22px] text-ink me-1">
            {formatNumber(cardContent.length, { locale })}
          </b>
          {t('draftsCount', { count: cardContent.length }).replace(/^\d+\s*/, '')}
        </span>
      </div>

      {cardContent.map((card) => {
        const canApprove = card.actions.includes('approve')
        const canReject = card.actions.includes('reject')
        const canEdit = isWorker && card.actions.includes('edit')
        const canDelete = isWorker && card.actions.includes('delete')
        const busy = pendingId === card.id && isPending
        const basePath = '/namliya/drafts'
        const catColor =
          card.kind === 'material_resource' ? 'bg-gold text-ink' : 'bg-blue text-surface'
        return (
          <Card
            key={card.id}
            effect="flat"
            className="px-6.5 py-6 mb-4.5 shadow-ink shadow-[6px_6px_0]"
          >
            <div className="flex items-start gap-3.5 flex-wrap mb-3">
              <h3 className="font-display text-[26px] leading-[1.3] text-ink flex-1 min-w-55">
                {card.title}
              </h3>
              <span
                className={cn(
                  'border-[2.5px] border-ink rounded-full px-3.75 py-1 font-body font-bold text-[13px]',
                  catColor,
                )}
              >
                {card.category}
              </span>
            </div>
            {card.description && (
              <p className="font-medium font-body leading-[1.9] text-[16px] text-soft">
                {t.rich('rejectedBecause', {
                  reason: card.description,
                  b: (chunks) => <b className="font-extrabold text-ink">{chunks}</b>,
                })}
              </p>
            )}
            <div className="flex gap-3 flex-wrap mt-4 pt-4 border-t-[2.5px] border-dashed border-[rgba(26,23,20,0.26)]">
              <div className="bg-paper border-[2.5px] border-ink rounded-card px-4 py-2.75 flex-1 min-w-37.5">
                <span className="block font-body font-bold text-[12.5px] text-soft">
                  {card.cards.firstCard.title}
                </span>
                <span className="block font-display text-[19px] leading-[1.3] mt-1">
                  <span className="inline-grid size-6.5 place-items-center rounded-full bg-paper border-[2.5px] border-ink font-display text-[13px] leading-none text-ink align-middle me-1.5">
                    {card.cards.firstCard.name.charAt(0).toUpperCase()}
                  </span>
                  {card.cards.firstCard.name}
                </span>
              </div>
              {card.cards.restCards.map((entry, index) => (
                <div
                  key={index}
                  className="bg-paper border-[2.5px] border-ink rounded-card px-4 py-2.75 flex-1 min-w-37.5"
                >
                  <span className="block font-body font-bold text-[12.5px] text-soft">
                    {entry.header}
                  </span>
                  <span className="block font-display text-[19px] leading-[1.3] mt-1">
                    {entry.description}
                    {entry.vatNote && (
                      <small className="ms-1.5 font-body font-semibold text-[12.5px] text-soft">
                        {entry.vatNote}
                      </small>
                    )}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2.25 flex-wrap mt-4">
              {canApprove && (
                <Button
                  variant="primary"
                  size="sm"
                  disabled={busy}
                  loading={busy}
                  onClick={() =>
                    runAction(card.id, () => namlyaApi.approveDraft(card.id, card.revision))
                  }
                >
                  {t('postButton')}
                </Button>
              )}
              <Link
                href={`${basePath}/${card.id}`}
                className="border-[2.5px] border-ink text-ink bg-surface rounded-full font-body font-bold text-[14px] px-4 h-9 flex items-center cursor-pointer hover:bg-gold transition-colors"
              >
                {t('link5')}
              </Link>
              {canEdit && (
                <Link
                  href={`${basePath}/${card.id}/edit`}
                  className="border-[2.5px] border-ink text-ink bg-surface rounded-full font-body font-bold text-[14px] px-4 h-9 flex items-center cursor-pointer hover:bg-gold transition-colors"
                >
                  {t('link6')}
                </Link>
              )}
              {canReject && (
                <Button
                  variant="destructive"
                  size="sm"
                  effect="flat"
                  disabled={busy}
                  onClick={() => setRejectTarget({ id: card.id, title: card.title })}
                >
                  {t('rejectButton')}
                </Button>
              )}
              {canDelete && (
                <Button
                  variant="destructive"
                  size="sm"
                  effect="flat"
                  disabled={busy}
                  loading={busy}
                  onClick={() => runAction(card.id, () => namlyaApi.deleteDraft(card.id))}
                >
                  {t('deleteButton')}
                </Button>
              )}
            </div>
          </Card>
        )
      })}

      <Card
        effect="flat"
        className="flex items-center gap-4 bg-gold py-5 px-6 mt-5.5 shadow-ink shadow-[6px_6px_0]"
      >
        <Image src={keyIcon} alt="" width={42} height={42} />
        <p className="font-semibold font-body text-[16px] leading-[1.9] flex-1 min-w-50">
          {t.rich('note', { b: (chunks) => <b className="font-display text-[18px]">{chunks}</b> })}
        </p>
      </Card>

      <Dialog open={!!rejectTarget} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent closeLabel={t('close')}>
          <DialogTitle>{t('rejectDialogTitle')}</DialogTitle>
          <DialogDescription>
            {t('rejectDialogDesc', { title: rejectTarget?.title ?? '' })}
          </DialogDescription>
          <textarea
            ref={reasonRef}
            className="w-full min-h-28 rounded-card border-[2.5px] border-ink bg-paper px-4 py-3 font-body text-[16px] leading-[1.8] text-ink placeholder:text-soft focus:outline-none focus:ring-2 focus:ring-red"
            placeholder={t('rejectReasonPlaceholder')}
            dir="auto"
          />
          <div className="flex gap-2.5 mt-4">
            <Button variant="destructive" onClick={handleRejectSubmit}>
              {t('rejectConfirm')}
            </Button>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              {t('rejectCancel')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
