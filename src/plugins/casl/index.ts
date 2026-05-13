import { abilitiesPlugin } from '@casl/vue'
import type { App } from 'vue'
import { ability } from './ability'

export default function (app: App) {
    app.use(abilitiesPlugin, ability)
}

export * from './composables/useAppAbility'

// Helper to transform backend permissions to CASL rules
export const parsePermissions = (permissions: string[]) => {
    return permissions.map(permission => {
        const [action, ...subjectParts] = permission.split(' ')
        const subject = subjectParts.join(' ') || 'all'

        return {
            action,
            subject,
        }
    })
}
