import { OrganizationListings } from '@/components/OrganizationListings'
import { OrganizationProfileHeader } from '@/components/OrganizationProfileHeader'
import { EmptyState } from '@/components/ui/empty-state'
import HandIcon from '@/icons/hand.svg'
import { organizationApi } from '@/services/organizations'
import { getTranslations } from 'next-intl/server'
import { toCatalogListings } from '../catalog-listings'

export default async function HumanServicesPage({
  params,
}: PageProps<'/[lang]/organization/[id]/human-services'>) {
  const { id } = await params
  const t = await getTranslations('organizationProfile')
  const [{ data }, { data: catalog }] = await Promise.all([
    organizationApi.getPublicProfile(id),
    organizationApi.getHumanServices(id),
  ])
  const { organization } = data
  const provider = {
    name: organization.legalName,
    logoUrl: organization.logoUrl,
    badge: data.satisfaction,
  }
  const listings = toCatalogListings(catalog, organization, provider, t('details.humanService'))
  return (
    <div className="w-full pb-10">
      <OrganizationProfileHeader
        profile={data}
        section={t('humanServicesTitle')}
        sectionDescription={t('humanServicesDescription', {
          name: organization.legalName,
          count: listings.length,
        })}
      />
      <section className="mt-8">
        {listings.length ? (
          <OrganizationListings listings={listings} variant="human" hideActionsForEntity={id} />
        ) : (
          <EmptyState
            icon={HandIcon}
            title={t('humanServices')}
            description={t('noHumanServices')}
          />
        )}
      </section>
    </div>
  )
}
