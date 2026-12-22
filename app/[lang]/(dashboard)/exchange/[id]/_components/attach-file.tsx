import { conversationsApi } from '@/services/conversations/api'
import type { ExchangeFile } from '@/services/conversations/types'
import { fileExtension, fileSize } from './helpers'
import { Download } from 'lucide-react'

export function AttachFile({ exchangeId, file }: { exchangeId: string; file: ExchangeFile }) {
  const ext = fileExtension(file.fileName ?? '')
  const href =
    file.fileUrl ?? conversationsApi.downloadFileUrl(exchangeId, file.deliverableId ?? '')

  return (
    <a
      href={href}
      download={file.fileName ?? ''}
      className="mt-2.5 flex items-center gap-3 rounded-card border-[2.5px] border-ink bg-surface px-[15px] py-[11px] transition-colors hover:bg-gold"
    >
      <span className="grid size-[42px] shrink-0 place-items-center rounded-[10px] border-[2.5px] border-ink bg-red font-body text-[12px] font-extrabold text-surface">
        {ext}
      </span>
      <span className="min-w-0 flex-1">
        <b className="block truncate font-body text-[15px] font-extrabold">{file.fileName ?? ''}</b>
        <span className="block font-body text-[13px] font-semibold text-soft">
          {fileSize(file.fileSize)}
        </span>
      </span>
      <Download className="size-[20px] shrink-0 text-ink" />
    </a>
  )
}
