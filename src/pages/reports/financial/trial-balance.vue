<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

definePage({
  meta: {
    title: 'Trial Balance',
  },
})

interface TrialAccount {
  code: string
  name: string
  debit: number
  credit: number
}

const loading = ref(true)
const startDate = ref('')
const endDate = ref('')

const accounts = ref<TrialAccount[]>([])

const totalDebit = computed(() => accounts.value.reduce((sum, item) => sum + item.debit, 0))
const totalCredit = computed(() => accounts.value.reduce((sum, item) => sum + item.credit, 0))
const isBalanced = computed(() => Math.abs(totalDebit.value - totalCredit.value) < 0.01)

const headers = [
  { title: 'Account', key: 'name', sortable: true },
  { title: 'Debit', key: 'debit', align: 'end' as const },
  { title: 'Credit', key: 'credit', align: 'end' as const },
]

const fetchReport = () => {
  loading.value = true

  // MOCK DATA
  setTimeout(() => {
    accounts.value = [
      { code: '1001', name: 'Cash', debit: 55000.00, credit: 0 },
      { code: '1002', name: 'Bank Account', debit: 125000.00, credit: 0 },
      { code: '1200', name: 'Accounts Receivable', debit: 35000.00, credit: 0 },
      { code: '1500', name: 'Inventory', debit: 45000.00, credit: 0 },
      { code: '2000', name: 'Accounts Payable', debit: 0, credit: 20000.00 },
      { code: '2500', name: 'Long Term Loan', debit: 0, credit: 100000.00 },
      { code: '3000', name: 'Owner\'s Equity', debit: 0, credit: 100000.00 },
      { code: '4000', name: 'Sales Revenue', debit: 0, credit: 65000.00 },
      { code: '5000', name: 'Cost of Goods Sold', debit: 20000.00, credit: 0 },
      { code: '6000', name: 'Rent Expense', debit: 5000.00, credit: 0 },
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
          Trial Balance
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          A list of all the general ledger accounts and their balances.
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

    <!-- Data Table -->
    <VCard>
      <VDataTable
        :headers="headers"
        :items="accounts"
        :loading="loading"
        hover
      >
        <template #item.name="{ item }">
          <span class="font-weight-medium">{{ item.name }}</span>
          <span class="text-caption text-medium-emphasis ml-2">({{ item.code }})</span>
        </template>
        <template #item.debit="{ item }">
          <span v-if="item.debit > 0">{{ formatCurrency(item.debit) }}</span>
          <span
            v-else
            class="text-disabled"
          >-</span>
        </template>
        <template #item.credit="{ item }">
          <span v-if="item.credit > 0">{{ formatCurrency(item.credit) }}</span>
          <span
            v-else
            class="text-disabled"
          >-</span>
        </template>

        <!-- Footer row for totals -->
        <template #body.append>
          <tr class="bg-surface-variant font-weight-bold">
            <td class="text-end py-3">
              Total:
            </td>
            <td class="text-end py-3">
              {{ formatCurrency(totalDebit) }}
            </td>
            <td class="text-end py-3">
              {{ formatCurrency(totalCredit) }}
            </td>
          </tr>
        </template>

        <template #no-data>
          <div class="pa-8 text-center text-medium-emphasis">
            <VIcon
              icon="tabler-scale-outline"
              size="48"
              class="mb-2 opacity-50"
            />
            <p>No account balances found for the selected period.</p>
          </div>
        </template>
      </VDataTable>
    </VCard>

    <!-- Balance Indicator -->
    <VAlert
      v-if="!loading && accounts.length > 0"
      :color="isBalanced ? 'success' : 'error'"
      :icon="isBalanced ? 'tabler-scale' : 'tabler-scale-off'"
      class="mt-6"
      variant="tonal"
    >
      <div class="d-flex justify-space-between align-center font-weight-bold">
        <span v-if="isBalanced">Debits equal Credits. Trial Balance is balanced.</span>
        <span v-else>Debits do not equal Credits. Difference: {{ formatCurrency(Math.abs(totalDebit - totalCredit)) }}</span>
      </div>
    </VAlert>
  </div>
</template>
