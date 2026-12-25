import { Header } from '@/components/Header'
import { SessionGate } from '@/components/SessionGate'
import { SidebarNavMenu } from '@/components/SidebarNavMenu'
import { ContextRouteGuard } from '@/components/ContextRouteGuard'
import { getCurrentUser } from '@/services/auth/server'
import { orNull } from '@/services/http/or-null'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getNow } from 'next-intl/server'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [messages, now, profile] = await Promise.all([
    getMessages(),
    getNow(),
    orNull(getCurrentUser()),
  ])
  return (
    <NextIntlClientProvider messages={messages} now={now}>
      <SessionGate account={profile?.account}>
        <ContextRouteGuard>
          <div className="flex h-dvh min-w-0 flex-1 flex-col min-[821px]:flex-row">
            <SidebarNavMenu />
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
              <Header />
              <div id="dashboard-content-region" className="relative min-h-0 min-w-0 flex-1">
                <main className="h-full min-w-0 overflow-y-auto p-8 max-[820px]:p-4 dot-grid-bg">
                  {children}
                </main>
              </div>
            </div>
          </div>
        </ContextRouteGuard>
      </SessionGate>
    </NextIntlClientProvider>
  )
}
