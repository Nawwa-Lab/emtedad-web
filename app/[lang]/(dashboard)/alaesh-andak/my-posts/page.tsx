import { alaeshServerApi } from '@/services/alaesh/server'
import { MyPostsView } from './view'

export default async function AlaeshMyPostsPage() {
  const listings = await alaeshServerApi.myPosts({ limit: 50 })

  return <MyPostsView listings={listings.data.items} />
}
