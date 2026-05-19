/**
 * Permission catalog — mirrors accountify-backend/config/permissions.php
 * Format: "{action} {subject}" → CASL action + subject
 */

export const PERMISSION_ACTIONS = ['view', 'manage'] as const

export type PermissionAction = typeof PERMISSION_ACTIONS[number]

export const PERMISSION_MODULES: Record<string, string> = {
  'users': 'Users',
  'roles': 'Roles',
  'companies': 'Companies',
  'products': 'Products',
  'product stock': 'Product Stock',
  'customers': 'Customers',
  'vendors': 'Vendors',
  'proposals': 'Proposals',
  'retainers': 'Retainers',
  'bank accounts': 'Bank Accounts',
  'transfers': 'Transfers',
  'invoices': 'Invoices',
  'revenues': 'Revenues',
  'credit notes': 'Credit Notes',
  'purchase orders': 'Purchase Orders',
  'bills': 'Bills',
  'payments': 'Payments',
  'debit notes': 'Debit Notes',
  'chart of accounts': 'Chart of Accounts',
  'journal entries': 'Journal Entries',
  'write checks': 'Write Checks',
  'budgets': 'Budgets',
  'contracts': 'Contracts',
  'assets': 'Assets',
  'plans': 'Plans',
  'plan requests': 'Plan Requests',
  'coupons': 'Coupons',
  'orders': 'Orders',
  'email templates': 'Email Templates',
  'notification templates': 'Notification Templates',
  'reports': 'Reports',
  'taxes': 'Taxes',
  'categories': 'Categories',
  'units': 'Units',
  'custom fields': 'Custom Fields',
  'contract types': 'Contract Types',
  'landing page': 'Landing Page',
  'referral program': 'Referral Program',
  'settings': 'Settings',
}

export const SUPER_ADMIN_ONLY_MODULES = [
  'companies',
  'plans',
  'plan requests',
  'coupons',
  'orders',
  'email templates',
  'landing page',
] as const

export interface AclRule {
  action: PermissionAction
  subject: string
}

/** Build full permission name from action + subject */
export const permissionName = (action: PermissionAction, subject: string) =>
  `${action} ${subject}`

/** Routes accessible to any authenticated user (no permission required) */
export const PUBLIC_AUTHENTICATED_ROUTES = ['/', '/dashboard'] as const

/** Nav path → minimum permission to see the link */
export const NAV_ACL: Record<string, AclRule> = {
  '/users': { action: 'view', subject: 'users' },
  '/roles': { action: 'view', subject: 'roles' },
  '/companies': { action: 'view', subject: 'companies' },
  '/products': { action: 'view', subject: 'products' },
  '/product-stock': { action: 'view', subject: 'product stock' },
  '/customers': { action: 'view', subject: 'customers' },
  '/vendors': { action: 'view', subject: 'vendors' },
  '/proposals': { action: 'view', subject: 'proposals' },
  '/retainers': { action: 'view', subject: 'retainers' },
  '/bank-accounts': { action: 'view', subject: 'bank accounts' },
  '/transfers': { action: 'view', subject: 'transfers' },
  '/invoices': { action: 'view', subject: 'invoices' },
  '/revenues': { action: 'view', subject: 'revenues' },
  '/credit-notes': { action: 'view', subject: 'credit notes' },
  '/purchase-orders': { action: 'view', subject: 'purchase orders' },
  '/bills': { action: 'view', subject: 'bills' },
  '/payments': { action: 'view', subject: 'payments' },
  '/debit-notes': { action: 'view', subject: 'debit notes' },
  '/chart-of-accounts': { action: 'view', subject: 'chart of accounts' },
  '/journal-entries': { action: 'view', subject: 'journal entries' },
  '/write-checks': { action: 'view', subject: 'write checks' },
  '/budgets': { action: 'view', subject: 'budgets' },
  '/contracts': { action: 'view', subject: 'contracts' },
  '/assets': { action: 'view', subject: 'assets' },
  '/plans': { action: 'view', subject: 'plans' },
  '/plan-requests': { action: 'view', subject: 'plan requests' },
  '/coupons': { action: 'view', subject: 'coupons' },
  '/orders': { action: 'view', subject: 'orders' },
  '/templates/email': { action: 'view', subject: 'email templates' },
  '/templates/notification': { action: 'view', subject: 'notification templates' },
  '/taxes': { action: 'view', subject: 'taxes' },
  '/categories': { action: 'view', subject: 'categories' },
  '/units': { action: 'view', subject: 'units' },
  '/custom-fields': { action: 'view', subject: 'custom fields' },
  '/contract-types': { action: 'view', subject: 'contract types' },
  '/landing-page': { action: 'view', subject: 'landing page' },
  '/referral-program': { action: 'view', subject: 'referral program' },
  '/settings': { action: 'view', subject: 'settings' },
}

/** Path prefix → subject for route-level ACL */
const ROUTE_PREFIX_ACL: Array<{ prefix: string; subject: string }> = [
  { prefix: '/reports', subject: 'reports' },
]

const MANAGE_PATH_PATTERNS = [
  /\/create$/,
  /\/add$/,
  /\/edit$/,
  /\/manage$/,
]

/** Resolve ACL for a route path */
export function resolveRouteAcl(path: string): AclRule | null {
  const normalized = path.replace(/\/$/, '') || '/'

  if (PUBLIC_AUTHENTICATED_ROUTES.includes(normalized as typeof PUBLIC_AUTHENTICATED_ROUTES[number]))
    return null

  for (const { prefix, subject } of ROUTE_PREFIX_ACL) {
    if (normalized === prefix || normalized.startsWith(`${prefix}/`)) {
      const action = MANAGE_PATH_PATTERNS.some(p => p.test(normalized)) ? 'manage' : 'view'

      return { action, subject }
    }
  }

  const navMatch = Object.entries(NAV_ACL)
    .sort(([a], [b]) => b.length - a.length)
    .find(([navPath]) => normalized === navPath || normalized.startsWith(`${navPath}/`))

  if (!navMatch)
    return null

  const [, acl] = navMatch
  const needsManage = MANAGE_PATH_PATTERNS.some(p => p.test(normalized))

  return needsManage
    ? { action: 'manage', subject: acl.subject }
    : acl
}

/** Resolve CASL subject from a route path (e.g. /customers/1/edit → customers) */
export function getSubjectFromRoute(path: string): string | null {
  const normalized = path.replace(/\/$/, '') || '/'

  if (PUBLIC_AUTHENTICATED_ROUTES.includes(normalized as typeof PUBLIC_AUTHENTICATED_ROUTES[number]))
    return null

  const match = Object.entries(NAV_ACL)
    .sort(([a], [b]) => b.length - a.length)
    .find(([navPath]) => normalized === navPath || normalized.startsWith(`${navPath}/`))

  return match ? match[1].subject : null
}

export function getNavAcl(path: string | undefined): AclRule | undefined {
  if (!path)
    return undefined

  const normalized = path.replace(/\/$/, '') || '/'

  if (PUBLIC_AUTHENTICATED_ROUTES.includes(normalized as typeof PUBLIC_AUTHENTICATED_ROUTES[number]))
    return undefined

  if (NAV_ACL[normalized])
    return NAV_ACL[normalized]

  if (normalized.startsWith('/reports'))
    return { action: 'view', subject: 'reports' }

  return undefined
}
