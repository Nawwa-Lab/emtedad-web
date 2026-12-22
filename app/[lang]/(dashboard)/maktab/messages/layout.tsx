import { RoleRouteGuard } from '@/components/RoleRouteGuard'
import { officeAdminRoles } from '@/lib/utils/context'

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RoleRouteGuard roles={officeAdminRoles}>{children}</RoleRouteGuard>
}
