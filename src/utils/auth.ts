import { $api } from '@/utils/api'

/**
 * Perform login request
 * @param credentials { email: string, password: string }
 * @returns Promise with response data
 */
export const loginApi = async (credentials: any) => {
    return await $api('/api/login', {
        method: 'POST',
        body: credentials,
    })
}
