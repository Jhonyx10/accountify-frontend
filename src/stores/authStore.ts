import { defineStore } from 'pinia'
import type { PermissionAction } from '@/config/permissions'
import { permissionName } from '@/config/permissions'

export const useAuthStore = defineStore('auth', {
    state: () => ({
        permissions: [] as string[],
        userType: '' as string,
    }),
    getters: {
        isSuperAdmin: state => state.userType.toLowerCase() === 'super admin',
    },
    actions: {
        setAuth(user: { permissions?: string[]; type?: string }) {
            this.permissions = user.permissions ?? []
            this.userType = user.type ?? ''
        },
        setPermissions(permissions: string[]) {
            this.permissions = permissions
        },
        hasPermission(permission: string) {
            if (this.isSuperAdmin)
                return true

            return this.permissions.includes(permission)
        },
        can(action: PermissionAction, subject: string) {
            if (this.isSuperAdmin)
                return true

            const name = permissionName(action, subject)
            const manageName = permissionName('manage', subject)

            if (action === 'view')
                return this.permissions.includes(name) || this.permissions.includes(manageName)

            return this.permissions.includes(name)
        },
        clearAuth() {
            this.permissions = []
            this.userType = ''
        },
    },
})
