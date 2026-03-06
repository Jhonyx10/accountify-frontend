<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

definePage({
  meta: {
    title: 'Customer Balance Summary',
  },
})

interface BalanceItem {
  customerName: string
  balance: number
}

const loading = ref(true)
const balances = ref<BalanceItem[]>([])

const headers = [
  { title: 'Customer', key: 'customerName', sortable: true },
  { title: 'Total Balance', key: 'balance', align: 'end' as const },
]

const totalBalance = computed(() => balances.value.reduce((sum, item) => sum + item.balance, 0))

const fetchReport = () => {
  loading.value = true

  // MOCK DATA
  setTimeout(() => {
    balances.value = [
      { customerName: 'Acme Corp', balance: 2000.00 },
      { customerName: 'Globex Inc', balance: 2000.00 },
      { customerName: 'Initech', balance: 5000.00 },
      { customerName: 'Stark Industries', balance: 15000.00 },
      { customerName: 'Umbrella Corp', balance: 0.00 },
    ]
    loading.value = false
  }, 600)
}

onMounted(() => {
  fetchReport()
})

const printReport = () => {
  window.print()
}

const formatCurrency = (value: number) => {
  if (value === 0)
    return '-'

  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value)
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Customer Balance Summary
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Outstanding balances for each customer.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-printer"
        variant="tonal"
        @click="printReport"
      >
        Print
      </VBtn>
    </div>

    <VRow
      v-if="!loading"
      class="mb-6"
    >
      <VCol
        cols="12"
        md="4"
      >
        <VCard class="bg-primary text-white">
          <VCardText class="pa-6 d-flex justify-space-between align-center">
            <div>
              <div class="text-subtitle-1 mb-1">
                Total Outstanding
              </div>
              <div class="text-h4 font-weight-bold">
                {{ formatCurrency(totalBalance) }}
              </div>
            </div>
            <VIcon
              icon="tabler-wallet"
              size="48"
              class="opacity-50"
            />
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <!-- Data Table -->
    <VCard>
      <VDataTable
        :headers="headers"
        :items="balances"
        :loading="loading"
        hover
      >
        <template #item.balance="{ item }">
          <span :class="{ 'text-medium-emphasis': item.balance === 0, 'font-weight-bold text-primary': item.balance > 0 }">
            {{ formatCurrency(item.balance) }}
          </span>
        </template>
      </VDataTable>
    </VCard>
  </div>
</template>
