import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const nextConfig: NextConfig = {
  output: 'standalone',
  experimental: {
    globalNotFound: true,
  },
  async redirects() {
    return [
      {
        source: '/:lang/maktab',
        destination: '/:lang/maktab/balances',
        permanent: false,
      },
      {
        source: '/:lang/namliya',
        destination: '/:lang/namliya/service-offers',
        permanent: false,
      },
      {
        source: '/:lang/khalli-khales',
        destination: '/:lang/khalli-khales/browse',
        permanent: false,
      },
      {
        source: '/:lang/genny',
        destination: '/:lang/genny/browse',
        permanent: false,
      },
      {
        source: '/:lang/alaesh-andak',
        destination: '/:lang/alaesh-andak/browse',
        permanent: false,
      },
      {
        source: '/:lang/shbeik-lbeik',
        destination: '/:lang/shbeik-lbeik/browse',
        permanent: false,
      },
      {
        source: '/:lang/hakima',
        destination: '/:lang/hakima/browse',
        permanent: false,
      },
      {
        source: '/:lang/management',
        destination: '/:lang/management/organizations',
        permanent: false,
      },
    ]
  },
}

const withNextIntl = createNextIntlPlugin()
export default withNextIntl(nextConfig)
