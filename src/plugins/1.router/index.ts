import { setupLayouts } from 'virtual:meta-layouts'
import type { App } from 'vue'

import type { RouteRecordRaw } from 'vue-router/auto'

import { createRouter, createWebHistory } from 'vue-router/auto'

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

// Auth guard
router.beforeEach((to) => {
  const accessToken = useCookie('accessToken')
  const isLoggedIn = !!accessToken.value

  // If route is public, allow access
  if (to.meta?.public)
    return true

  // If not logged in and route is not public, redirect to login
  if (!isLoggedIn)
    return { path: '/login' }

  // If logged in and trying to access login page, redirect to home
  if (isLoggedIn && to.path === '/login')
    return { path: '/' }

  return true
})

export { router }

// Dynamic Document Title and Auth Guard
router.beforeEach((to, from, next) => {
  const isLoggedIn = !!useCookie('accessToken').value

  if (!to.meta.public && !isLoggedIn && to.path !== '/login') {
    return next({ path: '/login', query: { to: to.fullPath } })
  }

  const baseTitle = 'Accountify'

  // Try to use a meta title if explicitly set, else capitalize the route name
  if (to.meta && to.meta.title) {
    document.title = `${to.meta.title} - ${baseTitle}`
  }
  else if (to.name) {
    // Basic formatting for names like "contracts-id-edit" -> "Contracts Id Edit"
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

  next()
})

export default function (app: App) {
  app.use(router)
}
