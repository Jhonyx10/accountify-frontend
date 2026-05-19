import { abilitiesPlugin } from '@casl/vue'
import type { App } from 'vue'
import { ability } from './ability'
import { useAuthStore } from '@/stores/authStore'

export default function (app: App) {
    app.use(abilitiesPlugin, ability, { useGlobalProperties: true })
}

export * from './composables/useAppAbility'

export interface AbilityUser {
    type?: string
    permissions?: string[]
}

// Helper to transform backend permissions to CASL rules
const normalizeAction = (action: string) => {
    if (['create', 'edit', 'delete'].includes(action))
        return 'manage'

    return action
}

export const parsePermissions = (permissions: string[]) => {
    const rules = permissions.map(permission => {
        const [rawAction, ...subjectParts] = permission.split(' ')
        const action = normalizeAction(rawAction)
        const subject = subjectParts.join(' ') || 'all'

        return { action, subject }
    })

    // manage implies view for the same subject
    permissions.forEach(permission => {
        if (permission.startsWith('manage ')) {
            rules.push({
                action: 'view',
                subject: permission.slice('manage '.length),
            })
        }
    })

    return rules
}

/** Build CASL rules from Spatie permissions returned by the API */
export const buildAbilityRules = (user?: AbilityUser | null) => {
    const permissions = user?.permissions ?? []

    if (permissions.length > 0)
        return parsePermissions(permissions)

    // Fallback when role has no permissions synced yet
    if (user?.type?.toLowerCase() === 'super admin')
        return [{ action: 'manage', subject: 'all' }]

    return []
}

export const useModulePermission = () => {
    const ability = useAppAbility()
    const authStore = useAuthStore()

    // Returns true if user has 'manage <module>' permission
    const canManage = (moduleName: string) => {
        if (authStore.isSuperAdmin)
            return true

        return ability.can('manage', moduleName)
    }

    return {
        canManage
    }
}
