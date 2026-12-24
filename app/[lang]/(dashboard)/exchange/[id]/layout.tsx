import { getExchangeData } from './_components/exchange-data'
import { ExchangeProvider } from './_components/exchange-provider'

export default async function ExchangeLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const data = await getExchangeData(id)

  return (
    <ExchangeProvider
      id={id}
      exchange={data?.exchange ?? null}
      summary={data?.summary ?? null}
      agreement={data?.agreement ?? null}
    >
      {children}
    </ExchangeProvider>
  )
}
