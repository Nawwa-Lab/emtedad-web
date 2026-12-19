import { alaeshServerApi } from '@/services/alaesh/server'
import { BrowseView } from './view'

export default async function AlaeshBrowsePage() {
  const listings = await alaeshServerApi.listings({ limit: 50, status: 'active' })

  return <BrowseView listings={listings.data.items} />
}
