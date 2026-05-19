import { applyNavAcl } from '@/navigation/applyNavAcl'

const navItems = [
  // Dashboard
  {
    title: 'Dashboard',
    to: { path: '/' },
    icon: { icon: 'tabler-home' },
  },

  // Staff (for company users)
  {
    title: 'Staff',
    icon: { icon: 'tabler-users' },
    children: [
      {
        title: 'User',
        to: { path: '/users' },
      },
      {
        title: 'Role',
        to: { path: '/roles' },
      },
    ],
  },

  // Companies (for super admin)
  {
    title: 'Companies',
    to: { path: '/companies' },
    icon: { icon: 'tabler-users' },
  },

  // Product & Services
  {
    title: 'Product & Services',
    to: { path: '/products' },
    icon: { icon: 'tabler-shopping-cart' },
  },

  // Product Stock
  {
    title: 'Product Stock',
    to: { path: '/product-stock' },
    icon: { icon: 'tabler-box' },
  },

  // Customer
  {
    title: 'Customer',
    to: { path: '/customers' },
    icon: { icon: 'tabler-user-plus' },
  },

  // Vendor
  {
    title: 'Vendor',
    to: { path: '/vendors' },
    icon: { icon: 'tabler-note' },
  },

  // Presale
  {
    title: 'Presale',
    icon: { icon: 'tabler-file-certificate' },
    children: [
      {
        title: 'Proposal',
        to: { path: '/proposals' },
      },
      {
        title: 'Retainers',
        to: { path: '/retainers' },
      },
    ],
  },

  // Banking
  {
    title: 'Banking',
    icon: { icon: 'tabler-building-bank' },
    children: [
      {
        title: 'Account',
        to: { path: '/bank-accounts' },
      },
      {
        title: 'Transfer',
        to: { path: '/transfers' },
      },
    ],
  },

  // Income
  {
    title: 'Income',
    icon: { icon: 'tabler-file-invoice' },
    children: [
      {
        title: 'Invoice',
        to: { path: '/invoices' },
      },
      {
        title: 'Revenue',
        to: { path: '/revenues' },
      },
      {
        title: 'Credit Note',
        to: { path: '/credit-notes' },
      },
    ],
  },

  // Expense
  {
    title: 'Expense',
    icon: { icon: 'tabler-report-money' },
    children: [
      {
        title: 'Purchase Order',
        to: { path: '/purchase-orders' },
      },
      {
        title: 'Bill',
        to: { path: '/bills' },
      },
      {
        title: 'Payment',
        to: { path: '/payments' },
      },
      {
        title: 'Debit Note',
        to: { path: '/debit-notes' },
      },
    ],
  },

  // Double Entry
  {
    title: 'Double Entry',
    icon: { icon: 'tabler-scale' },
    children: [
      {
        title: 'Chart of Accounts',
        to: { path: '/chart-of-accounts' },
      },
      {
        title: 'Journal Entry',
        to: { path: '/journal-entries' },
      },
      {
        title: 'Write Checks',
        to: { path: '/write-checks' },
      },
      {
        title: 'Ledger Summary',
        to: { path: '/reports/ledger-summary' },
      },
      {
        title: 'Balance Sheet',
        to: { path: '/reports/balance-sheet' },
      },
      {
        title: 'Trial Balance',
        to: { path: '/reports/trial-balance' },
      },
    ],
  },

  // Budget Planner
  {
    title: 'Budget Planner',
    to: { path: '/budgets' },
    icon: { icon: 'tabler-businessplan' },
  },

  // Contract
  {
    title: 'Contract',
    to: { path: '/contracts' },
    icon: { icon: 'tabler-device-floppy' },
  },

  // Assets
  {
    title: 'Assets',
    to: { path: '/assets' },
    icon: { icon: 'tabler-calculator' },
  },

  // Plan (super admin only)
  {
    title: 'Plan',
    to: { path: '/plans' },
    icon: { icon: 'tabler-trophy' },
  },

  // Plan Request (super admin only)
  {
    title: 'Plan Request',
    to: { path: '/plan-requests' },
    icon: { icon: 'tabler-arrow-up-right-circle' },
  },

  // Coupon (super admin only)
  {
    title: 'Coupon',
    to: { path: '/coupons' },
    icon: { icon: 'tabler-gift' },
  },

  // Order (super admin only)
  {
    title: 'Order',
    to: { path: '/orders' },
    icon: { icon: 'tabler-shopping-cart-plus' },
  },

  // Email Template (super admin only)
  {
    title: 'Email Template',
    to: { path: '/templates/email' },
    icon: { icon: 'tabler-template' },
  },

  // Notification Template (company only)
  {
    title: 'Notification Template',
    to: { path: '/templates/notification' },
    icon: { icon: 'tabler-bell' },
  },

  // Report
  {
    title: 'Report',
    icon: { icon: 'tabler-chart-line' },
    children: [
      {
        title: 'Business overview',
        children: [
          { title: 'Balance Sheet', to: { path: '/reports/financial/balance-sheet' } },
          { title: 'Cash Flow', to: { path: '/reports/financial/cash-flow' } },
          { title: 'Profit & Loss', to: { path: '/reports/financial/profit-loss' } },
          { title: 'Income VS Expense', to: { path: '/reports/financial/income-vs-expense' } },
          { title: 'Audit Trail', to: { path: '/reports/vendor/audit-trail' } },
        ],
      },
      {
        title: 'Who owes you',
        children: [
          { title: 'Accounts Receivable', to: { path: '/reports/customer/accounts-receivable' } },
          { title: 'Account Statement', to: { path: '/reports/customer/account-statement' } },
          { title: 'Customer Balance', to: { path: '/reports/customer/customer-balance' } },
          { title: 'Collection', to: { path: '/reports/customer/collection' } },
          { title: 'Invoice Summary', to: { path: '/reports/customer/invoice-summary' } },
        ],
      },
      {
        title: 'Sales and inventory',
        children: [
          { title: 'Income Summary', to: { path: '/reports/financial/income-summary' } },
          { title: 'Inventory Valuation', to: { path: '/reports/inventory/inventory-valuation' } },
          { title: 'Product Stock', to: { path: '/reports/inventory/product-stock' } },
        ],
      },
      {
        title: 'What you owe',
        children: [
          { title: 'Accounts Payable', to: { path: '/reports/vendor/accounts-payable' } },
          { title: 'Vendor Balance', to: { path: '/reports/vendor/vendor-balance' } },
          { title: 'Expense Summary', to: { path: '/reports/financial/expense-summary' } },
          { title: 'Bill Summary', to: { path: '/reports/vendor/bill-summary' } },
          { title: 'Tax Summary', to: { path: '/reports/vendor/tax-summary' } },
        ],
      },
    ],
  },

  // Constant
  {
    title: 'Constant',
    icon: { icon: 'tabler-chart-arcs' },
    children: [
      {
        title: 'Taxes',
        to: { path: '/taxes' },
      },
      {
        title: 'Category',
        to: { path: '/categories' },
      },
      {
        title: 'Unit',
        to: { path: '/units' },
      },
      {
        title: 'Custom Field',
        to: { path: '/custom-fields' },
      },
      {
        title: 'Contract Type',
        to: { path: '/contract-types' },
      },
    ],
  },

  // Landing Page (super admin only)
  {
    title: 'Landing Page',
    to: { path: '/landing-page' },
    icon: { icon: 'tabler-license' },
  },

  // Referral Program
  {
    title: 'Referral Program',
    to: { path: '/referral-program' },
    icon: { icon: 'tabler-discount-2' },
  },

  // Settings
  {
    title: 'Settings',
    to: { path: '/settings' },
    icon: { icon: 'tabler-settings' },
  },
]

export default applyNavAcl(navItems)
