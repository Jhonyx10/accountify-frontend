<script setup lang="ts">
import { onMounted, ref } from 'vue'

definePage({
  meta: {
    title: 'Dashboard',
  },
})

// Dashboard statistics
const stats = ref({
  totalCustomers: 0,
  totalVendors: 0,
  totalInvoices: 0,
  totalBills: 0,
  totalRevenue: 0,
  totalExpense: 0,
  netProfit: 0,
  pendingInvoices: 0,
})

const loading = ref(true)

// Fetch dashboard data
const fetchDashboardData = async () => {
  try {
    loading.value = true

    // TODO: Replace with actual API call
    // const response = await fetch('http://localhost:8000/api/dashboard')
    // const data = await response.json()

    // Mock data for now
    stats.value = {
      totalCustomers: 150,
      totalVendors: 85,
      totalInvoices: 320,
      totalBills: 245,
      totalRevenue: 125000,
      totalExpense: 85000,
      netProfit: 40000,
      pendingInvoices: 45,
    }
  }
  catch (error) {
    console.error('Error fetching dashboard data:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchDashboardData()
})

// Format currency
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(value)
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="mb-6">
      <h2 class="text-h4 font-weight-bold mb-2">
        Dashboard
      </h2>
      <p class="text-body-1 text-medium-emphasis">
        Welcome to Accountify - Your complete accounting solution
      </p>
    </div>

    <!-- Statistics Cards -->
    <VRow v-if="!loading">
      <!-- Total Customers -->
      <VCol
        cols="12"
        sm="6"
        md="3"
      >
        <VCard>
          <VCardText class="d-flex align-center justify-space-between">
            <div>
              <p class="text-caption text-medium-emphasis mb-1">
                Total Customers
              </p>
              <h3 class="text-h4 font-weight-bold">
                {{ stats.totalCustomers }}
              </h3>
            </div>
            <VAvatar
              color="primary"
              variant="tonal"
              size="42"
            >
              <VIcon
                icon="tabler-user-plus"
                size="24"
              />
            </VAvatar>
          </VCardText>
        </VCard>
      </VCol>

      <!-- Total Vendors -->
      <VCol
        cols="12"
        sm="6"
        md="3"
      >
        <VCard>
          <VCardText class="d-flex align-center justify-space-between">
            <div>
              <p class="text-caption text-medium-emphasis mb-1">
                Total Vendors
              </p>
              <h3 class="text-h4 font-weight-bold">
                {{ stats.totalVendors }}
              </h3>
            </div>
            <VAvatar
              color="success"
              variant="tonal"
              size="42"
            >
              <VIcon
                icon="tabler-note"
                size="24"
              />
            </VAvatar>
          </VCardText>
        </VCard>
      </VCol>

      <!-- Total Invoices -->
      <VCol
        cols="12"
        sm="6"
        md="3"
      >
        <VCard>
          <VCardText class="d-flex align-center justify-space-between">
            <div>
              <p class="text-caption text-medium-emphasis mb-1">
                Total Invoices
              </p>
              <h3 class="text-h4 font-weight-bold">
                {{ stats.totalInvoices }}
              </h3>
            </div>
            <VAvatar
              color="info"
              variant="tonal"
              size="42"
            >
              <VIcon
                icon="tabler-file-invoice"
                size="24"
              />
            </VAvatar>
          </VCardText>
        </VCard>
      </VCol>

      <!-- Pending Invoices -->
      <VCol
        cols="12"
        sm="6"
        md="3"
      >
        <VCard>
          <VCardText class="d-flex align-center justify-space-between">
            <div>
              <p class="text-caption text-medium-emphasis mb-1">
                Pending Invoices
              </p>
              <h3 class="text-h4 font-weight-bold">
                {{ stats.pendingInvoices }}
              </h3>
            </div>
            <VAvatar
              color="warning"
              variant="tonal"
              size="42"
            >
              <VIcon
                icon="tabler-clock"
                size="24"
              />
            </VAvatar>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <!-- Financial Overview -->
    <VRow
      v-if="!loading"
      class="mt-4"
    >
      <!-- Total Revenue -->
      <VCol
        cols="12"
        md="4"
      >
        <VCard color="success">
          <VCardText>
            <div class="d-flex align-center justify-space-between mb-2">
              <p class="text-caption text-white mb-0">
                Total Revenue
              </p>
              <VIcon
                icon="tabler-trending-up"
                color="white"
              />
            </div>
            <h2 class="text-h3 font-weight-bold text-white">
              {{ formatCurrency(stats.totalRevenue) }}
            </h2>
          </VCardText>
        </VCard>
      </VCol>

      <!-- Total Expense -->
      <VCol
        cols="12"
        md="4"
      >
        <VCard color="error">
          <VCardText>
            <div class="d-flex align-center justify-space-between mb-2">
              <p class="text-caption text-white mb-0">
                Total Expense
              </p>
              <VIcon
                icon="tabler-trending-down"
                color="white"
              />
            </div>
            <h2 class="text-h3 font-weight-bold text-white">
              {{ formatCurrency(stats.totalExpense) }}
            </h2>
          </VCardText>
        </VCard>
      </VCol>

      <!-- Net Profit -->
      <VCol
        cols="12"
        md="4"
      >
        <VCard color="primary">
          <VCardText>
            <div class="d-flex align-center justify-space-between mb-2">
              <p class="text-caption text-white mb-0">
                Net Profit
              </p>
              <VIcon
                icon="tabler-chart-line"
                color="white"
              />
            </div>
            <h2 class="text-h3 font-weight-bold text-white">
              {{ formatCurrency(stats.netProfit) }}
            </h2>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <!-- Loading State -->
    <VRow v-if="loading">
      <VCol cols="12">
        <VCard>
          <VCardText class="text-center py-10">
            <VProgressCircular
              indeterminate
              color="primary"
              size="64"
            />
            <p class="text-body-1 mt-4">
              Loading dashboard data...
            </p>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>
  </div>
</template>
