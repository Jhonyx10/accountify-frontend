import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { getSubjectFromRoute } from '@/config/permissions'
import { usePermission } from '@/composables/usePermission'

/**
 * Permission checks for the current module (from route or explicit subject).
 * Use `canManage` to hide/disable add, edit, and delete actions.
 */
export function useModulePermission(explicitSubject?: string) {
  const route = useRoute()
  const { canManage: checkManage, canView: checkView } = usePermission()

  const subject = computed(() => explicitSubject ?? getSubjectFromRoute(route.path) ?? '')

  const canManage = computed(() => {
    if (!subject.value)
      return true

    return checkManage(subject.value)
  })

  const canView = computed(() => {
    if (!subject.value)
      return true

    return checkView(subject.value)
  })

  return {
    subject,
    canManage,
    canView,
  }
}
