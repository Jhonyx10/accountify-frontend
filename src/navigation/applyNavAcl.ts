import type { NavGroup, NavLink, VerticalNavItems } from '@layouts/types'
import { getNavAcl } from '@/config/permissions'

function applyToLink(item: NavLink): NavLink {
  const path = typeof item.to === 'object' && item.to && 'path' in item.to
    ? String(item.to.path)
    : undefined

  const acl = getNavAcl(path)

  if (!acl)
    return item

  return { ...item, action: acl.action, subject: acl.subject }
}

function applyToGroup(item: NavGroup): NavGroup {
  return {
    ...item,
    children: item.children.map(child => {
      if ('children' in child)
        return applyToGroup(child as NavGroup)

      return applyToLink(child as NavLink)
    }),
  }
}

export function applyNavAcl(items: VerticalNavItems): VerticalNavItems {
  return items.map(item => {
    if ('children' in item)
      return applyToGroup(item as NavGroup)

    if ('to' in item || 'href' in item)
      return applyToLink(item as NavLink)

    return item
  })
}
