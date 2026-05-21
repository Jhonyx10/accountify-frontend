import { setupLayouts } from 'virtual:meta-layouts'
import type { App } from 'vue'

import type { RouteRecordRaw } from 'vue-router/auto'

import { createRouter, createWebHistory } from 'vue-router/auto'
import { canAccessRoute } from '@/utils/routeAcl'

function recursiveLayouts(route: RouteRecordRaw): RouteRecordRaw {
  if (route.children) {
    for (let i = 0; i < route.children.length; i++)
      route.children[i] = recursiveLayouts(route.children[i])

    return route
  }

  return setupLayouts([route])[0]
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to) {
    if (to.hash)
      return { el: to.hash, behavior: 'smooth', top: 60 }

    return { top: 0 }
  },
  extendRoutes: pages => [
    ...[...pages].map(route => recursiveLayouts(route)),
  ],
})

// Auth guard and Dynamic Document Title
router.beforeEach(to => {
  const accessToken = useCookie('accessToken')
  const isLoggedIn = !!accessToken.value

  const baseTitle = 'Accountify'
  if (to.meta && to.meta.title) {
    document.title = `${to.meta.title} - ${baseTitle}`
  }
  else if (to.name) {
    const formattedName = String(to.name)
      .split('-')
      .filter(word => word !== 'id' && word !== 'index')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')

    document.title = formattedName ? `${formattedName} - ${baseTitle}` : baseTitle
  }
  else {
    document.title = baseTitle
  }

  // If route is public, allow access (but redirect to home if already logged in and visiting login)
  if (to.meta?.public) {
    if (isLoggedIn && to.path === '/login')
      return { path: '/' }

    return true
  }

  // If not logged in and route is not public, redirect to login
  if (!isLoggedIn)
    return { path: '/login', query: { to: to.fullPath } }

  if (to.path === '/not-authorized')
    return true

  if (!canAccessRoute(to))
    return { path: '/not-authorized' }

  return true
})

export default function (app: App) {
  app.use(router)
}
