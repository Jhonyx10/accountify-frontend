import { useAbility } from '@casl/vue'
import { useAuthStore } from '@/stores/authStore'
import type { PermissionAction } from '@/config/permissions'
import { permissionName } from '@/config/permissions'

export function usePermission() {
  const ability = useAbility()
  const authStore = useAuthStore()

  const can = (action: PermissionAction, subject: string) =>
    ability.can(action, subject)

  const canManage = (subject: string) => {
    if (authStore.isSuperAdmin)
      return true

    return ability.can('manage', subject)
  }

  const canView = (subject: string) => {
    if (authStore.isSuperAdmin)
      return true

    return ability.can('view', subject) || ability.can('manage', subject)
  }

  const hasPermission = (name: string) =>
    authStore.hasPermission(name)

  const hasAny = (...names: string[]) =>
    names.some(name => authStore.hasPermission(name))

  const check = (action: PermissionAction, subject: string) =>
    hasPermission(permissionName(action, subject)) || can(action, subject)

  return {
    can,
    canManage,
    canView,
    hasPermission,
    hasAny,
    check,
  }
}
