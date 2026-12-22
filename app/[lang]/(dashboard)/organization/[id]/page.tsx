import { OrganizationOfferCarousel } from '@/components/OrganizationOfferCarousel'
import { OrganizationProfileHeader } from '@/components/OrganizationProfileHeader'
import { OrganizationTeam } from '@/components/OrganizationTeam'
import { EmptyState } from '@/components/ui/empty-state'
import BuildingIcon from '@/icons/building.svg'
import HandIcon from '@/icons/hand.svg'
import { formatNumber } from '@/lib/utils/formatter'
import { organizationApi } from '@/services/organizations'
import { getLocale, getTranslations } from 'next-intl/server'
import { toCatalogListings } from './catalog-listings'

export default async function OrganizationPage({ params }: PageProps<'/[lang]/organization/[id]'>) {
  const { id } = await params
  const locale = await getLocale()
  const t = await getTranslations('organizationProfile')
  const [{ data }, { data: hsCatalog }, { data: mrCatalog }] = await Promise.all([
    organizationApi.getPublicProfile(id),
    organizationApi.getHumanServices(id),
    organizationApi.getMaterialResources(id),
  ])
  const { organization, members } = data
  const provider = {
    name: organization.legalName,
    logoUrl: organization.logoUrl,
    badge: data.satisfaction,
  }
  const humanServices = toCatalogListings(hsCatalog, organization, provider, t('humanServices'))
  const materialResources = toCatalogListings(
    mrCatalog,
    organization,
    provider,
    t('materialResources'),
  )

  return (
    <div className="w-full pb-10">
      <OrganizationProfileHeader profile={data} />
      <section>
        {humanServices.length ? (
          <OrganizationOfferCarousel
            title={t('humanServices')}
            countLabel={t('humanServicesCount', {
              count: formatNumber(humanServices.length, { locale }),
            })}
            href={`/organization/${id}/human-services`}
            listings={humanServices.slice(0, 5)}
            previousLabel={t('previous')}
            nextLabel={t('next')}
            hideActionsForEntity={id}
          />
        ) : (
          <div className="mt-9">
            <EmptyState
              icon={HandIcon}
              title={t('humanServices')}
              description={t('noHumanServices')}
            />
          </div>
        )}
        {materialResources.length ? (
          <OrganizationOfferCarousel
            title={t('materialResources')}
            countLabel={t('materialResourcesCount', {
              count: formatNumber(materialResources.length, { locale }),
            })}
            href={`/organization/${id}/material-resources`}
            listings={materialResources.slice(0, 4)}
            previousLabel={t('previous')}
            nextLabel={t('next')}
            hideActionsForEntity={id}
          />
        ) : (
          <div className="mt-9">
            <EmptyState
              icon={BuildingIcon}
              title={t('materialResources')}
              description={t('noMaterialResources')}
            />
          </div>
        )}
      </section>
      <OrganizationTeam members={members} />
    </div>
  )
}
