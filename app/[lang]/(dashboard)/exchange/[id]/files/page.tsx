'use client'

import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import MessageIcon from '@/icons/message.svg'
import { conversationsApi } from '@/services/conversations/api'
import type { ExchangeFile } from '@/services/conversations/types'
import type { PageCursor } from '@/services/workspace/types'
import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useState } from 'react'
import { useExchange } from '../layout'
import { AttachFile } from '../_components/attach-file'

const threadClass =
  'rounded-panel border-3 border-ink bg-surface max-h-[900px] px-6 py-[26px] shadow-[6px_6px_0]'

export default function FilesPage() {
  const { id } = useExchange()
  const t = useTranslations('messages')
  const [files, setFiles] = useState<ExchangeFile[]>([])
  const [page, setPage] = useState<PageCursor | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!id) return
    conversationsApi
      .files(id, { limit: 20 })
      .then((res) => {
        setFiles(res.data.items)
        setPage(res.data.page)
      })
      .catch(() => {})
      .finally(() => setLoaded(true))
  }, [id])

  const loadMore = useCallback(() => {
    if (!page?.nextCursor) return
    conversationsApi
      .files(id, { limit: 20, cursor: page.nextCursor })
      .then((res) => {
        setFiles((prev) => [...prev, ...res.data.items])
        setPage(res.data.page)
      })
      .catch(() => {})
  }, [id, page])

  return (
    <div className={threadClass}>
      {loaded && files.length === 0 && (
        <EmptyState
          icon={MessageIcon}
          title={t('noFiles')}
          description={t('noFilesDescription')}
          className="border-0 bg-transparent"
        />
      )}
      <div className="grid grid-cols-2 gap-3.5 max-[820px]:grid-cols-1">
        {files.map((file) => (
          <AttachFile key={file.deliverableId ?? file.fileName} exchangeId={id} file={file} />
        ))}
      </div>
      {page?.hasMore && (
        <div className="mt-4 text-center">
          <Button variant="outline" onClick={loadMore}>
            {t('loadMore')}
          </Button>
        </div>
      )}
    </div>
  )
}
