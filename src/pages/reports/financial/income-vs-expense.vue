<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    title: 'Income VS Expense',
  },
})

const loading = ref(true)
const currentYear = new Date().getFullYear()
const selectedYear = ref(currentYear)

const availableYears = [currentYear - 2, currentYear - 1, currentYear]

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

interface MonthlyData {
  month: string
  income: number
  expense: number
}

const monthlyData = ref<MonthlyData[]>([])

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showMessage = (message: string) => {
  messageContent.value = message
  isMessageDialogVisible.value = true
}

const totalIncome = computed(() => monthlyData.value.reduce((sum, item) => sum + item.income, 0))
const totalExpense = computed(() => monthlyData.value.reduce((sum, item) => sum + item.expense, 0))
const netProfit = computed(() => totalIncome.value - totalExpense.value)

const fetchReport = () => {
  loading.value = true

  // MOCK DATA for each month
  setTimeout(() => {
    monthlyData.value = months.map(month => ({
      month,
      income: Math.floor(Math.random() * 50000) + 10000,
      expense: Math.floor(Math.random() * 30000) + 5000,
    }))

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
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value)
}

const exportExcel = () => {
  showMessage('Exporting to Excel (Mock)')
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-print-none d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Income VS Expense
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Monthly comparison between total income and total expenses.
        </p>
      </div>
      <div>
        <VBtn
          color="secondary"
          prepend-icon="tabler-download"
          variant="tonal"
          class="mr-2"
          @click="exportExcel"
        >
          Export
        </VBtn>
        <VBtn
          color="primary"
          prepend-icon="tabler-printer"
          variant="tonal"
          @click="printReport"
        >
          Print
        </VBtn>
      </div>
    </div>

    <!-- Filters -->
    <VCard class="mb-6 d-print-none">
      <VCardText>
        <VRow align="center">
          <VCol
            cols="12"
            md="3"
          >
            <VSelect
              v-model="selectedYear"
              :items="availableYears"
              label="Year"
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
              height="40"
              @click="fetchReport"
            >
              Apply
            </VBtn>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <VProgressLinear
      v-if="loading"
      indeterminate
      color="primary"
      class="mb-4 d-print-none"
      rounded
    />

    <!-- Summary Cards -->
    <VRow
      v-if="!loading"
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
      <VCol
        cols="12"
        md="4"
      >
        <VCard class="bg-error text-white">
          <VCardText class="pa-6 d-flex justify-space-between align-center">
            <div>
              <div class="text-subtitle-1 mb-1">
                Total Expense
              </div>
              <div class="text-h4 font-weight-bold">
                {{ formatCurrency(totalExpense) }}
              </div>
            </div>
            <VIcon
              icon="tabler-trending-down"
              size="48"
              class="opacity-50"
            />
          </VCardText>
        </VCard>
      </VCol>
      <VCol
        cols="12"
        md="4"
      >
        <VCard :class="netProfit >= 0 ? 'bg-primary-lighten-1 text-white' : 'bg-warning text-white'">
          <VCardText class="pa-6 d-flex justify-space-between align-center">
            <div>
              <div class="text-subtitle-1 mb-1">
                Net Difference
              </div>
              <div class="text-h4 font-weight-bold">
                {{ formatCurrency(netProfit) }}
              </div>
            </div>
            <VIcon
              icon="tabler-cash"
              size="48"
              class="opacity-50"
            />
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <div
      v-if="!loading"
      class="print-area pb-12"
    >
      <div class="text-center mb-6 mt-6 d-none d-print-block">
        <h2 class="text-h5 font-weight-bold">
          Accountify Solutions
        </h2>
        <h3 class="text-h6">
          Income VS Expense (Monthly)
        </h3>
        <p class="text-medium-emphasis">
          Year: {{ selectedYear }}
        </p>
      </div>

      <VCard
        flat
        class="border"
      >
        <VTable
          density="comfortable"
          class="text-no-wrap data-table"
        >
          <thead>
            <tr class="bg-var-theme-background">
              <th class="font-weight-bold">
                Month
              </th>
              <th class="text-right font-weight-bold">
                Income
              </th>
              <th class="text-right font-weight-bold">
                Expense
              </th>
              <th class="text-right font-weight-bold">
                Net Difference
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in monthlyData"
              :key="item.month"
            >
              <td class="font-weight-medium px-6 py-3">
                {{ item.month }}
              </td>
              <td class="text-right text-success">
                {{ formatCurrency(item.income) }}
              </td>
              <td class="text-right text-error">
                {{ formatCurrency(item.expense) }}
              </td>
              <td
                class="text-right font-weight-bold"
                :class="item.income - item.expense >= 0 ? 'text-primary' : 'text-warning'"
              >
                {{ formatCurrency(item.income - item.expense) }}
              </td>
            </tr>
            <tr class="bg-primary-lighten-4">
              <td class="font-weight-bold px-6 py-4 text-h6">
                TOTAL
              </td>
              <td class="text-right font-weight-bold text-success border-t pt-4 pb-4">
                {{ formatCurrency(totalIncome) }}
              </td>
              <td class="text-right font-weight-bold text-error border-t pt-4 pb-4">
                {{ formatCurrency(totalExpense) }}
              </td>
              <td class="text-right font-weight-bold border-t border-double-bottom pt-4 pb-4 text-primary text-h6">
                {{ formatCurrency(netProfit) }}
              </td>
            </tr>
          </tbody>
        </VTable>
      </VCard>
    </div>

    <MessageDialog
      v-model:is-dialog-visible="isMessageDialogVisible"
      :message="messageContent"
    />
  </div>
</template>

<style scoped>
.data-table {
  border-collapse: collapse;
}

.border-t {
  border-top: 2px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.border-double-bottom {
  border-bottom: 3px double rgba(var(--v-border-color), var(--v-border-opacity));
}

/* Print CSS */
@media print {
  .d-print-none {
    display: none !important;
  }

  .print-area {
    padding: 0 !important;
    margin: 0 !important;
    width: 100%;
  }

  body * {
    visibility: hidden;
  }

  .print-area,
  .print-area * {
    visibility: visible;
  }

  .print-area {
    position: absolute;
    left: 0;
    top: 0;
  }
}
</style>
