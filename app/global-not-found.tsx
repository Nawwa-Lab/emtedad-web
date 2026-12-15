import './[lang]/globals.css'
import { NotFoundDialog } from '@/components/NotFoundDialog'
import { lalezarFont, rubikFont } from '@/lib/fonts'
import type { Metadata } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'

export const metadata: Metadata = {
  title: '404',
}

export default async function GlobalNotFound() {
  const messages = await getMessages()

  return (
    <html lang="ar" dir="rtl">
      <body
        className={`flex flex-col relative ${rubikFont.variable} ${lalezarFont.variable} bg-paper`}
      >
        <NextIntlClientProvider messages={messages}>
          <NotFoundDialog />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
