'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/toast'
import Star2Icon from '@/icons/star-2.svg'
import { agreementsApi } from '@/services/agreements/api'
import { AMENDMENT_FIELDS, type AmendmentField } from '@/services/agreements/types'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useState } from 'react'
import { DiffBox } from '../_components/diff-box'
import { formatTermValue } from '../_components/helpers'
import { ProposeDialog } from '../_components/propose-dialog'
import { useExchange } from '../layout'

type DecisionState = Record<string, 'accept' | 'reject'>

export default function AgreementPage() {
  const { id, agreement, summary, side, isManager, reload, exchange } = useExchange()
  const t = useTranslations('messages')
  const ta = useTranslations('agreements')
  const locale = useLocale()
  const [proposeOpen, setProposeOpen] = useState(false)
  const [proposeMode, setProposeMode] = useState<'propose' | 'edit'>('propose')
  const [withdrawing, setWithdrawing] = useState(false)
  const [decisions, setDecisions] = useState<DecisionState>({})
  const [submitting, setSubmitting] = useState(false)

  const shahamham = t('shahamham')
  const amendment = agreement?.amendment
  const pending = amendment?.status === 'pending'
  const locked = summary?.agreementLocked
  const isAuthor = pending && side === amendment?.authorSide

  const handleWithdraw = async (fields?: AmendmentField[]) => {
    if (!id || !agreement || withdrawing) return
    setWithdrawing(true)
    try {
      await agreementsApi.withdraw(id, {
        version: agreement.version,
        revision: agreement.amendmentRevision,
        fields,
      })
      reload()
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'status' in err && err.status === 409) {
        reload()
      }
      toast.add({ title: t('errors.generic') })
    } finally {
      setWithdrawing(false)
    }
  }

  const handleDecide = (field: string, decision: 'accept' | 'reject') => {
    setDecisions((prev) => ({ ...prev, [field]: decision }))
  }

  const handleDecideAll = (decision: 'accept' | 'reject') => {
    if (!amendment?.changes) return
    setDecisions(Object.fromEntries(Object.keys(amendment.changes).map((f) => [f, decision])))
  }

  const handleSubmitDecisions = async () => {
    if (!id || !agreement || submitting) return
    setSubmitting(true)
    try {
      await agreementsApi.decide(id, {
        version: agreement.version,
        revision: agreement.amendmentRevision,
        decisions: decisions as Record<AmendmentField, 'accept' | 'reject'>,
      })
      setDecisions({})
      reload()
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'status' in err && err.status === 409) {
        reload()
      }
      toast.add({ title: t('errors.generic') })
    } finally {
      setSubmitting(false)
    }
  }

  const openPropose = () => {
    setProposeMode('propose')
    setProposeOpen(true)
  }

  const openEdit = () => {
    setProposeMode('edit')
    setProposeOpen(true)
  }

  const kind = exchange?.kind ?? summary?.exchangeType
  const isMaterial = kind === 'material_resource'

  const allFields: string[] = [
    ...AMENDMENT_FIELDS.filter((f) => {
      if (!isMaterial && f.startsWith('material')) return false
      return true
    }),
    'cashDepositEgp',
  ]

  const terms = agreement?.terms
  const visibleRows = terms
    ? allFields.filter((f) => {
        const val = terms[f as keyof typeof terms]
        return val !== undefined && val !== null
      })
    : []

  const changedFields = pending && amendment ? Object.keys(amendment.changes) : []
  const allDecided = changedFields.length > 0 && changedFields.every((f) => decisions[f])

  const missingFields = agreement?.missingRequiredFields ?? []

  const authorName = pending && amendment ? (summary?.[amendment.authorSide]?.name ?? '') : ''
  const counterName =
    pending && amendment
      ? (summary?.[amendment.authorSide === 'provider' ? 'recipient' : 'provider']?.name ?? '')
      : ''

  return (
    <>
      {isManager && !pending && (
        <div className="mb-5 flex flex-wrap items-center gap-4 rounded-card border-[3px] border-ink shadow-[6px_6px_0] bg-gold px-[22px] py-[18px]">
          <span className="flex-1 min-w-[210px]">
            <b className="block font-display text-[22px]/[1.3]">{ta('editbar.title')}</b>
            <span className="mt-[3px] block font-body text-[14.5px] font-semibold text-soft">
              {ta('editbar.subtitle')}
            </span>
          </span>
          <Button variant="primary" shape="round" effect="3d" onClick={openPropose}>
            {t('agreement.lockNotice.editButton')}
          </Button>
        </div>
      )}
      <div className="rounded-panel border-3 border-ink bg-surface px-6 py-[26px] shadow-[6px_6px_0]">
        {/* Tags */}
        {(locked || pending) && (
          <div className="mb-4 flex flex-wrap items-center gap-3">
            {locked && (
              <Badge color="gold" effect="flat" className="font-extrabold">
                {ta('tags.current')}
              </Badge>
            )}
            {pending && (
              <Badge color="red" effect="flat" className="font-extrabold">
                {ta('tags.proposed')}
              </Badge>
            )}
          </div>
        )}

        {/* Missing fields notice */}
        {missingFields.length > 0 && (
          <div className="mb-5 flex flex-wrap items-start gap-3.5 rounded-card border-[3px] border-ink bg-gold px-5 py-4">
            <span className="flex h-[42px] w-[38px] shrink-0 items-center justify-center">
              <Image src={Star2Icon} alt="" className="h-auto w-full max-h-full max-w-full" />
            </span>
            <div className="min-w-[200px] flex-1">
              <p className="font-body text-[15.5px]/[1.85] font-bold">{t('agreement.missing')}</p>
              <ul className="mt-1 list-disc ps-5 font-body text-[14px] font-medium text-soft">
                {missingFields.map((f) => (
                  <li key={f}>{t(`agreement.rows.${f}`)}</li>
                ))}
              </ul>
            </div>
            {isManager && !pending && (
              <Button
                variant="primary"
                shape="round"
                effect="3d"
                className="shrink-0"
                onClick={openPropose}
              >
                {t('agreement.lockNotice.editButton')}
              </Button>
            )}
          </div>
        )}

        {/* Edit bar — shown when manager can propose */}

        {/* Agreement rows — each field with inline pending block when amended */}
        <section>
          {visibleRows.map((rowKey) => {
            const value = formatTermValue(
              rowKey,
              terms![rowKey as keyof typeof terms],
              locale,
              shahamham,
            )
            const change =
              pending && amendment?.changes
                ? amendment.changes[rowKey as keyof typeof amendment.changes]
                : undefined

            return (
              <div key={rowKey} className="border-b-[2.5px] border-dashed border-ink/25">
                <div className="grid grid-cols-[172px_1fr] gap-4 py-[18px] last:border-b-0 max-[760px]:grid-cols-1 max-[760px]:gap-2">
                  <span className="font-display text-[19px]/[1.35]">
                    {t(`agreement.rows.${rowKey}`)}
                  </span>
                  <span className="font-body text-[16.5px]/[1.9] font-medium text-soft">
                    {value}
                  </span>
                </div>

                {/* Inline pending amendment for this field */}
                {change && (
                  <div className="mb-4 rounded-card border-[3px] border-ink bg-gold px-[18px] py-4">
                    <div className="mb-3 flex items-center gap-[11px] font-display text-[19px]">
                      <span className="flex h-[28px] w-[28px] shrink-0 items-center justify-center">
                        <Image
                          src={Star2Icon}
                          alt=""
                          className="h-auto w-full max-h-full max-w-full"
                        />
                      </span>
                      {ta('pending.title', { org: counterName })}
                    </div>

                    <div className="grid grid-cols-2 gap-3 max-[620px]:grid-cols-1 font-body">
                      <DiffBox
                        state="old"
                        label={ta('diff.current')}
                        text={formatTermValue(rowKey, change.before, locale, shahamham)}
                      />
                      <DiffBox
                        state="new"
                        label={
                          isAuthor
                            ? ta('diff.proposed')
                            : ta('diff.proposedBy', { org: authorName })
                        }
                        text={formatTermValue(rowKey, change.after, locale, shahamham)}
                      />
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center gap-[11px]">
                      {isAuthor && isManager ? (
                        <>
                          <span className="min-w-[180px] flex-1 text-[14.5px] font-bold font-body">
                            {amendment.reason && (
                              <span className="text-soft">
                                {ta('pending.note').replace(/السبب:.*/, `${amendment.reason}`)}
                              </span>
                            )}
                          </span>
                          <Button
                            variant="outline"
                            shape="round"
                            effect="flat"
                            className="h-auto px-[18px] py-[9px] text-[14.5px]"
                            onClick={openEdit}
                          >
                            {ta('pending.editAction')}
                          </Button>
                          <Button
                            variant="outline"
                            shape="round"
                            effect="flat"
                            className="h-auto px-[18px] py-[9px] text-[14.5px]"
                            disabled={withdrawing}
                            onClick={() => void handleWithdraw([rowKey as AmendmentField])}
                          >
                            {ta('pending.withdrawAction')}
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="min-w-[150px] flex-1 text-[14.5px] font-bold text-soft">
                            {decisions[rowKey]
                              ? ta(
                                  `amendments.status.${decisions[rowKey] === 'accept' ? 'accepted' : 'rejected'}`,
                                )
                              : ta('amendments.status.waiting')}
                          </span>
                          {!decisions[rowKey] && (
                            <>
                              <Button
                                variant="outline"
                                effect="flat"
                                className="h-auto bg-gold px-[22px] py-[9px] text-[15px] font-extrabold shadow-ink shadow-[3px_3px_0] hover:translate-x-px hover:translate-y-px hover:shadow-[1px_1px_0]"
                                onClick={() => handleDecide(rowKey, 'accept')}
                              >
                                {ta('amendments.actions.accept')}
                              </Button>
                              <Button
                                variant="outline"
                                effect="flat"
                                className="h-auto border-red bg-surface px-5 py-[9px] text-[15px] text-red hover:border-ink hover:bg-red hover:text-surface"
                                onClick={() => handleDecide(rowKey, 'reject')}
                              >
                                {ta('amendments.actions.reject')}
                              </Button>
                            </>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )
          })}

          {/* Bulk actions for the non-author — accept all / reject all / submit */}
          {pending && !isAuthor && changedFields.length > 1 && (
            <div className="mt-[22px] flex flex-wrap gap-3 border-t-[3px] border-dashed border-ink pt-5">
              <Button
                variant="outline"
                effect="flat"
                className="h-auto bg-gold px-[22px] py-[9px] text-[15px] font-extrabold shadow-ink shadow-[3px_3px_0] hover:translate-x-px hover:translate-y-px hover:shadow-[1px_1px_0]"
                onClick={() => handleDecideAll('accept')}
              >
                {ta('amendments.actions.acceptAll')}
              </Button>
              <Button
                variant="outline"
                effect="flat"
                className="h-auto border-red bg-surface px-5 py-[9px] text-[15px] text-red hover:border-ink hover:bg-red hover:text-surface"
                onClick={() => handleDecideAll('reject')}
              >
                {ta('amendments.actions.rejectAll')}
              </Button>
            </div>
          )}

          {/* Submit decisions button — appears when all fields are decided */}
          {pending && !isAuthor && allDecided && (
            <div className="mt-4">
              <Button
                variant="primary"
                shape="round"
                effect="3d"
                className="font-extrabold"
                disabled={submitting}
                onClick={() => void handleSubmitDecisions()}
              >
                {ta('amendments.actions.submit')}
              </Button>
            </div>
          )}

          {/* Author bulk withdraw */}
          {pending && isAuthor && isManager && changedFields.length > 1 && (
            <div className="mt-[22px] flex flex-wrap gap-3 border-t-[3px] border-dashed border-ink pt-5">
              <Button
                variant="outline"
                shape="round"
                effect="flat"
                className="text-[15px] text-red"
                disabled={withdrawing}
                onClick={() => void handleWithdraw()}
              >
                {ta('pending.withdrawAction')}
              </Button>
            </div>
          )}
        </section>

        {/* Lock notice */}
        {locked && (
          <div className="mt-5 flex flex-wrap items-center gap-4 rounded-card border-[3px] border-ink bg-gold px-5 py-4">
            <span className="flex h-[42px] w-[38px] shrink-0 items-center justify-center">
              <Image src={Star2Icon} alt="" className="h-auto w-full max-h-full max-w-full" />
            </span>
            <p className="min-w-[200px] flex-1 font-body text-[15.5px]/[1.85] font-bold">
              {t('agreement.lockNotice.text')} <b>{t('agreement.lockNotice.bold')}</b>
            </p>
          </div>
        )}

        {/* Open bar */}
        <div className="mt-5 flex flex-wrap items-center gap-4 rounded-card border-[3px] border-ink bg-blue px-[22px] py-[18px] text-surface">
          <div className="min-w-[230px] flex-1">
            <b className="block font-display text-[18px]">{ta('openbar.title')}</b>
            <span className="mt-[5px] block font-body text-[16px]/[1.9] font-semibold">
              {ta('openbar.body')}
            </span>
          </div>
        </div>

        <ProposeDialog open={proposeOpen} onOpenChange={setProposeOpen} mode={proposeMode} />
      </div>
    </>
  )
}
