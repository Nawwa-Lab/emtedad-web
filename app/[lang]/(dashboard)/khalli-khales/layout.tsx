import { RouteHeader } from '@/components/RouteHeader'
import { getDictionary } from '@/i18n/dictionary/get-dictionary'
import { KhalliKhalesNav } from './components'

export default async function KhalliKhalesLayout({ children }: { children: React.ReactNode }) {
  const dict = await getDictionary()
  const browse = dict.khalliKhalesBrowse

  return (
    <>
      <RouteHeader
        routes={[{ pattern: '/khalli-khales/browse$', description: browse.description }]}
        title={browse.title}
      >
        <KhalliKhalesNav labels={browse} />
      </RouteHeader>

      {children}
    </>
  )
}
