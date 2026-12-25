import { InvitationPage } from '../_components/invitation-check'
import { OrganizationForm } from './organization-form'

export default function OrganizationInvitationPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>
}) {
  return (
    <InvitationPage type="organization" searchParams={searchParams}>
      {({ token, preview }) => <OrganizationForm key={token} token={token} preview={preview} />}
    </InvitationPage>
  )
}
