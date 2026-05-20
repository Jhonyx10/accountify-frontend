import { ofetch } from 'ofetch'

export const $api = ofetch.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  async onRequest({ options }) {
    // Need to use localStorage as fallback because the token is stored there
    const cookieToken = useCookie('accessToken').value
    const accessToken = cookieToken || (typeof localStorage !== 'undefined' ? localStorage.getItem('accessToken') : null)

    if (accessToken) {
      options.headers = options.headers || {}
      if (options.headers instanceof Headers) {
        options.headers.append('Authorization', `Bearer ${accessToken}`)
        options.headers.append('Accept', 'application/json')
      }
      else {
        options.headers['Authorization'] = `Bearer ${accessToken}`
        options.headers['Accept'] = 'application/json'
      }
    }
    else {
      if (options.headers instanceof Headers) {
        options.headers.append('Accept', 'application/json')
      }
      else {
        options.headers = options.headers || {}
        options.headers['Accept'] = 'application/json'
      }
    }
  },
})
