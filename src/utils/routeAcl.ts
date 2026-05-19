import { useAbility } from '@casl/vue'
import type { RouteLocationNormalized } from 'vue-router'
import { resolveRouteAcl } from '@/config/permissions'

export function canAccessRoute(to: RouteLocationNormalized): boolean {
  const acl = resolveRouteAcl(to.path)

  if (!acl)
    return true

  const ability = useAbility()

  if (ability.can('manage', acl.subject))
    return true

  return ability.can(acl.action, acl.subject)
}
