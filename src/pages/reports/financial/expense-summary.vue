<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    title: 'Expense Summary',
  },
})

const loading = ref(true)
const currentYear = new Date().getFullYear()
const selectedYear = ref(currentYear)
const selectedCategory = ref<string | null>(null)
const selectedVendor = ref<string | null>(null)

const availableYears = [currentYear - 2, currentYear - 1, currentYear]
const categories = ['Software Subscriptions', 'Rent', 'Office Supplies', 'Marketing', 'Utilities']
const vendors = ['AWS Services', 'GitHub', 'WeWork', 'OfficeMax', 'Facebook Ads', 'Meralco']
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

interface MonthlyExpense {
  month: string
  amount: number
}

const expenses = ref<MonthlyExpense[]>([])

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showMessage = (message: string) => {
  messageContent.value = message
  isMessageDialogVisible.value = true
}

const totalExpense = computed(() => expenses.value.reduce((sum, item) => sum + item.amount, 0))

const fetchReport = () => {
  loading.value = true

  // MOCK DATA based on selected filters
  setTimeout(() => {
    expenses.value = months.map(month => ({
      month,
      amount: Math.floor(Math.random() * 20000) + 1000,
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

const exportExcel = () => {
  showMessage('Exporting to Excel (Mock)')
}

const formatCurrency = (value: number) => {
  if (value === 0)
    return '-'

  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value)
}
</script>

<template>
  <div class="print-area">
    <!-- Page Header -->
    <div class="d-print-none d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Expense Summary
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Monthly breakdown of running expenses.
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
            md="3"
          >
            <VSelect
              v-model="selectedCategory"
              :items="categories"
              label="Select Category"
              variant="outlined"
              hide-details
              clearable
            />
          </VCol>
          <VCol
            cols="12"
            md="3"
          >
            <VSelect
              v-model="selectedVendor"
              :items="vendors"
              label="Select Vendor"
              variant="outlined"
              hide-details
              clearable
            />
          </VCol>
          <VCol
            cols="12"
            md="3"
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

    <!-- Summary Card -->
    <VRow
      v-if="!loading"
      class="mb-6 d-print-none"
    >
      <VCol
        cols="12"
        md="4"
      >
        <VCard class="bg-error text-white">
          <VCardText class="pa-6 d-flex justify-space-between align-center">
            <div>
              <div class="text-subtitle-1 mb-1 text-white opacity-90">
                Total Expenses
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
    </VRow>

    <!-- Print Header -->
    <div class="d-none d-print-block text-center mb-6 mt-4">
      <h2 class="text-h5 font-weight-bold">
        Accountify Solutions
      </h2>
      <h3 class="text-h6">
        Expense Summary
      </h3>
      <p class="text-medium-emphasis">
        Year: {{ selectedYear }}
        <span v-if="selectedCategory">| Category: {{ selectedCategory }}</span>
        <span v-if="selectedVendor">| Vendor: {{ selectedVendor }}</span>
      </p>
    </div>

    <!-- Data Table -->
    <VCard
      v-if="!loading"
      flat
      class="border"
      :class="{ 'd-print-border-none': false }"
    >
      <VTable
        density="comfortable"
        class="text-no-wrap qbo-table"
      >
        <thead>
          <tr class="bg-var-theme-background">
            <th class="font-weight-bold">
              Month
            </th>
            <th class="text-right font-weight-bold">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="item in expenses"
            :key="item.month"
          >
            <td class="font-weight-medium px-6 py-3">
              {{ item.month }}
            </td>
            <td class="text-right text-error">
              {{ formatCurrency(item.amount) }}
            </td>
          </tr>
          <tr class="bg-error-lighten-4">
            <td class="font-weight-bold px-6 py-4 text-h6 text-uppercase">
              TOTAL
            </td>
            <td class="text-right font-weight-bold border-t border-double-bottom pt-4 pb-4 px-4 text-error text-h6">
              {{ formatCurrency(totalExpense) }}
            </td>
          </tr>
        </tbody>
      </VTable>
    </VCard>

    <MessageDialog
      v-model:is-dialog-visible="isMessageDialogVisible"
      :message="messageContent"
    />
  </div>
</template>

<style scoped>
.qbo-table {
  border-collapse: collapse;
}

.border-t {
  border-top: 2px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.border-double-bottom {
  border-bottom: 3px double rgba(var(--v-border-color), var(--v-border-opacity));
}

@media print {
  .d-print-none {
    display: none !important;
  }

  .print-area {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    background-color: white;
    /* Ensure white background on print */
  }

  body * {
    visibility: hidden;
  }

  .print-area,
  .print-area * {
    visibility: visible;
  }
}
</style>
