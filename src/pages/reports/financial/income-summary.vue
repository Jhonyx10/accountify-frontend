<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

definePage({
  meta: {
    title: 'Income Summary',
  },
})

interface IncomeItem {
  date: string
  category: string
  customer: string
  amount: number
}

const loading = ref(true)
const startDate = ref('')
const endDate = ref('')

const incomes = ref<IncomeItem[]>([])

const totalIncome = computed(() => incomes.value.reduce((sum, item) => sum + item.amount, 0))

const headers = [
  { title: 'Date', key: 'date', sortable: true },
  { title: 'Category', key: 'category', sortable: true },
  { title: 'Customer', key: 'customer', sortable: true },
  { title: 'Amount', key: 'amount', align: 'end' as const },
]

const fetchReport = () => {
  loading.value = true

  // MOCK DATA
  setTimeout(() => {
    incomes.value = [
      { date: '2026-03-01', category: 'Product Sales', customer: 'Acme Corp', amount: 5000.00 },
      { date: '2026-03-02', category: 'Service Revenue', customer: 'Globex Inc', amount: 2500.00 },
      { date: '2026-03-03', category: 'Product Sales', customer: 'Umbrella Corp', amount: 8000.00 },
      { date: '2026-03-04', category: 'Consulting', customer: 'Stark Industries', amount: 15000.00 },
      { date: '2026-03-05', category: 'Service Revenue', customer: 'Initech', amount: 4500.00 },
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
          Income Summary
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          A detailed breakdown of total income received within a specific period.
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

    <!-- Filters -->
    <VCard class="mb-6">
      <VCardText>
        <VRow>
          <VCol
            cols="12"
            md="3"
          >
            <VTextField
              v-model="startDate"
              type="date"
              label="Start Date"
              variant="outlined"
              hide-details
            />
          </VCol>
          <VCol
            cols="12"
            md="3"
          >
            <VTextField
              v-model="endDate"
              type="date"
              label="End Date"
              variant="outlined"
              hide-details
            />
          </VCol>
          <VCol
            cols="12"
            md="2"
          >
            <VBtn
              color="primary"
              block
              class="mt-1"
              height="40"
              @click="fetchReport"
            >
              Apply
            </VBtn>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Summary Card -->
    <VRow
      v-if="incomes.length > 0"
      class="mb-6"
    >
      <VCol
        cols="12"
        md="4"
      >
        <VCard class="bg-success text-white">
          <VCardText class="pa-6 d-flex justify-space-between align-center">
            <div>
              <div class="text-subtitle-1 mb-1">
                Total Income
              </div>
              <div class="text-h4 font-weight-bold">
                {{ formatCurrency(totalIncome) }}
              </div>
            </div>
            <VIcon
              icon="tabler-trending-up"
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
        :items="incomes"
        :loading="loading"
        hover
      >
        <template #item.amount="{ item }">
          <span class="font-weight-medium text-success">{{ formatCurrency(item.amount) }}</span>
        </template>
        <template #no-data>
          <div class="pa-8 text-center text-medium-emphasis">
            <VIcon
              icon="tabler-currency-dollar-off"
              size="48"
              class="mb-2 opacity-50"
            />
            <p>No income records found for the selected period.</p>
          </div>
        </template>
      </VDataTable>
    </VCard>
  </div>
</template>
