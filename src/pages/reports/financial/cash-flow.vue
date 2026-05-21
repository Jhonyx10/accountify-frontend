<script setup lang="ts">
import { onMounted, ref } from 'vue'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    title: 'Cash Flow',
  },
})

const loading = ref(true)
const startDate = ref(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().substring(0, 10))
const endDate = ref(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().substring(0, 10))
const reportType = ref('summary')

interface CashFlowItem {
  description: string
  amount: number
}

interface DetailedCashFlowItem {
  date: string
  accountsReceivable: number | null
  accountsPayable: number | null
  bankAccounts: number
  netInflows: number | null
  projectedBalance: number
}

// Summary Data
const operatingActivities = ref<CashFlowItem[]>([])
const investingActivities = ref<CashFlowItem[]>([])
const financingActivities = ref<CashFlowItem[]>([])

// Detailed Data
const detailedData = ref<DetailedCashFlowItem[]>([])
const beginningBalance = ref(1952573.49)

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showMessage = (message: string) => {
  messageContent.value = message
  isMessageDialogVisible.value = true
}

const fetchReport = () => {
  loading.value = true

  // MOCK DATA
  setTimeout(() => {
    // SUMMARY
    operatingActivities.value = [
      { description: 'Net Income', amount: 45000.00 },
      { description: 'Depreciation', amount: 5000.00 },
      { description: 'Increase in Accounts Receivable', amount: -15000.00 },
      { description: 'Increase in Accounts Payable', amount: 10000.00 },
    ]

    investingActivities.value = [
      { description: 'Purchase of Equipment', amount: -25000.00 },
    ]

    financingActivities.value = [
      { description: 'Proceeds from Loan', amount: 50000.00 },
      { description: 'Dividends Paid', amount: -10000.00 },
    ]

    // DETAILED
    detailedData.value = [
      { date: '01-Mar-26', accountsReceivable: null, accountsPayable: null, bankAccounts: 1952573.49, netInflows: null, projectedBalance: 1952573.49 },
      { date: '02-Mar-26', accountsReceivable: null, accountsPayable: null, bankAccounts: 1952573.49, netInflows: null, projectedBalance: 1952573.49 },
      { date: '03-Mar-26', accountsReceivable: 73430.00, accountsPayable: null, bankAccounts: 1952573.49, netInflows: 73430.00, projectedBalance: 2026003.49 },
      { date: '04-Mar-26', accountsReceivable: 156167.20, accountsPayable: null, bankAccounts: 2026003.49, netInflows: 156167.20, projectedBalance: 2182170.69 },
      { date: '05-Mar-26', accountsReceivable: 28300.00, accountsPayable: null, bankAccounts: 2182170.69, netInflows: 28300.00, projectedBalance: 2210470.69 },
      { date: '06-Mar-26', accountsReceivable: 9300.00, accountsPayable: null, bankAccounts: 2210470.69, netInflows: 9300.00, projectedBalance: 2219770.69 },
      { date: '07-Mar-26', accountsReceivable: 131200.00, accountsPayable: null, bankAccounts: 2219770.69, netInflows: 131200.00, projectedBalance: 2350970.69 },
      { date: '08-Mar-26', accountsReceivable: null, accountsPayable: null, bankAccounts: 2350970.69, netInflows: null, projectedBalance: 2350970.69 },
    ]

    loading.value = false
  }, 600)
}

const calculateTotal = (activities: CashFlowItem[]) => {
  return activities.reduce((sum, item) => sum + item.amount, 0)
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

const formatCurrency = (value: number | null) => {
  if (value === null || isNaN(value))
    return '-'

  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value)
}

const formatNumber = (value: number | null) => {
  if (value === null || isNaN(value))
    return '-'

  return new Intl.NumberFormat('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-print-none d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Cash Flow Statement
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Details of cash inflows and outflows during a specific period.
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
            <AppDateTimePicker
              v-model="startDate"
              label="Start Date"
              variant="outlined"
              hide-details
            />
          </VCol>
          <VCol
            cols="12"
            md="3"
          >
            <AppDateTimePicker
              v-model="endDate"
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
              height="40"
              @click="fetchReport"
            >
              Apply
            </VBtn>
          </VCol>
          <VCol
            cols="12"
            md="4"
            class="text-right"
          >
            <VBtnToggle
              v-model="reportType"
              mandatory
              variant="outlined"
              divided
            >
              <VBtn value="summary">
                Summary
              </VBtn>
              <VBtn value="detailed">
                Detailed
              </VBtn>
            </VBtnToggle>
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

    <!-- Report Content -->
    <div
      v-if="!loading"
      class="print-area pb-12"
    >
      <div class="text-center mb-6">
        <h2 class="text-h5 font-weight-bold">
          Accountify Solutions
        </h2>
        <h3 class="text-h6">
          Cash Flow Report <span v-if="reportType === 'detailed'">(Detailed)</span>
        </h3>
        <p class="text-medium-emphasis">
          {{ startDate }} to {{ endDate }}
        </p>
      </div>

      <VCard
        v-if="reportType === 'summary'"
        flat
        class="border"
      >
        <VTable
          density="comfortable"
          class="text-no-wrap qbo-table"
        >
          <tbody>
            <!-- Operating Activities -->
            <tr class="bg-var-theme-background">
              <td
                colspan="2"
                class="font-weight-bold text-subtitle-1"
              >
                OPERATING ACTIVITIES
              </td>
            </tr>
            <tr
              v-for="(item, index) in operatingActivities"
              :key="index"
            >
              <td class="pl-10">
                {{ item.description }}
              </td>
              <td class="text-right">
                {{ formatCurrency(item.amount) }}
              </td>
            </tr>
            <tr class="bg-var-theme-surface">
              <td class="font-weight-bold pl-6">
                Net Cash from Operating Activities
              </td>
              <td class="text-right font-weight-bold border-t">
                {{ formatCurrency(calculateTotal(operatingActivities)) }}
              </td>
            </tr>

            <!-- Investing Activities -->
            <tr class="bg-var-theme-background">
              <td
                colspan="2"
                class="font-weight-bold text-subtitle-1 mt-4"
              >
                INVESTING ACTIVITIES
              </td>
            </tr>
            <tr
              v-for="(item, index) in investingActivities"
              :key="`inv${index}`"
            >
              <td class="pl-10">
                {{ item.description }}
              </td>
              <td class="text-right">
                {{ formatCurrency(item.amount) }}
              </td>
            </tr>
            <tr class="bg-var-theme-surface">
              <td class="font-weight-bold pl-6">
                Net Cash from Investing Activities
              </td>
              <td class="text-right font-weight-bold border-t">
                {{ formatCurrency(calculateTotal(investingActivities)) }}
              </td>
            </tr>

            <!-- Financing Activities -->
            <tr class="bg-var-theme-background">
              <td
                colspan="2"
                class="font-weight-bold text-subtitle-1 mt-4"
              >
                FINANCING ACTIVITIES
              </td>
            </tr>
            <tr
              v-for="(item, index) in financingActivities"
              :key="`fin${index}`"
            >
              <td class="pl-10">
                {{ item.description }}
              </td>
              <td class="text-right">
                {{ formatCurrency(item.amount) }}
              </td>
            </tr>
            <tr class="bg-var-theme-surface">
              <td class="font-weight-bold pl-6">
                Net Cash from Financing Activities
              </td>
              <td class="text-right font-weight-bold border-t">
                {{ formatCurrency(calculateTotal(financingActivities)) }}
              </td>
            </tr>

            <!-- Net Increase in Cash -->
            <tr class="bg-primary-lighten-4">
              <td class="text-h6 font-weight-bold pt-4 pb-4">
                NET INCREASE (DECREASE) IN CASH
              </td>
              <td class="text-right text-h6 font-weight-bold border-double-bottom pt-4 pb-4 text-primary">
                {{ formatCurrency(calculateTotal(operatingActivities) + calculateTotal(investingActivities)
                  + calculateTotal(financingActivities)) }}
              </td>
            </tr>
          </tbody>
        </VTable>
      </VCard>

      <VCard
        v-if="reportType === 'detailed'"
        flat
        class="border"
      >
        <VTable
          density="comfortable"
          class="text-no-wrap qbo-table"
        >
          <thead>
            <tr class="bg-var-theme-background">
              <th class="text-left font-weight-bold" />
              <th class="text-right font-weight-bold text-uppercase">
                Accounts Receivable
              </th>
              <th class="text-right font-weight-bold text-uppercase">
                Accounts Payable
              </th>
              <th class="text-right font-weight-bold text-uppercase">
                Bank Accounts
              </th>
              <th class="text-right font-weight-bold text-uppercase">
                Net Inflows
              </th>
              <th class="text-right font-weight-bold text-uppercase">
                Projected Balance
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="font-weight-bold pl-6">
                Beginning Balance
              </td>
              <td class="text-right" />
              <td class="text-right" />
              <td class="text-right" />
              <td class="text-right" />
              <td class="text-right font-weight-bold">
                {{ formatNumber(beginningBalance) }}
              </td>
            </tr>

            <tr
              v-for="(item, index) in detailedData"
              :key="index"
            >
              <td class="pl-10 text-medium-emphasis">
                {{ item.date }}
              </td>
              <td class="text-right">
                {{ formatNumber(item.accountsReceivable) }}
              </td>
              <td class="text-right">
                {{ formatNumber(item.accountsPayable) }}
              </td>
              <td class="text-right text-primary">
                {{ formatNumber(item.bankAccounts) }}
              </td>
              <td class="text-right text-info">
                {{ formatNumber(item.netInflows) }}
              </td>
              <td class="text-right font-weight-medium">
                {{ formatNumber(item.projectedBalance) }}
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
.qbo-table {
  border-collapse: collapse;
}

.border-t {
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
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
