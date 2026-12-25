import { InvitationPage } from '../_components/invitation-check'
import { MemberForm } from './member-form'

export default function MemberInvitationPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>
}) {
  return (
    <InvitationPage type="member" searchParams={searchParams}>
      {({ token, preview }) => <MemberForm key={token} token={token} preview={preview} />}
    </InvitationPage>
  )
}
