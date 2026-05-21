<script setup lang="ts">
import { onMounted, ref } from 'vue'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    title: 'Account Statement',
  },
})

interface Transaction {
  date: string
  reference: string
  description: string
  debit: number
  credit: number
  balance: number
}

const loading = ref(true)
const transactions = ref<Transaction[]>([])
const accounts = ref([{ title: 'Cash (1001)', value: 1 }, { title: 'Bank Account (1002)', value: 2 }])
const selectedAccount = ref<number | null>(1)

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showMessage = (message: string) => {
  messageContent.value = message
  isMessageDialogVisible.value = true
}

const startDate = ref(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().substring(0, 10))
const endDate = ref(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().substring(0, 10))

const openingBalance = ref(0)
const closingBalance = ref(0)

const headers = [
  { title: 'Date', key: 'date', sortable: true },
  { title: 'Reference', key: 'reference', sortable: true },
  { title: 'Description', key: 'description' },
  { title: 'Debit', key: 'debit', align: 'end' as const },
  { title: 'Credit', key: 'credit', align: 'end' as const },
  { title: 'Balance', key: 'balance', align: 'end' as const },
]

const fetchReport = () => {
  loading.value = true

  // MOCK DATA
  setTimeout(() => {
    if (!selectedAccount.value) {
      transactions.value = []
      loading.value = false

      return
    }

    openingBalance.value = 5000.00
    closingBalance.value = 6500.00

    transactions.value = [
      { date: '2026-03-01', reference: 'TRX-001', description: 'Opening Balance', debit: 0, credit: 0, balance: 5000.00 },
      { date: '2026-03-05', reference: 'INV-1002', description: 'Payment from Acme Corp', debit: 2000.00, credit: 0, balance: 7000.00 },
      { date: '2026-03-10', reference: 'BILL-55', description: 'Office Supplies', debit: 0, credit: 500.00, balance: 6500.00 },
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

const exportExcel = () => {
  showMessage('Exporting to Excel (Mock)')
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value)
}
</script>

<template>
  <div class="print-area">
    <!-- Page Header -->
    <div class="d-print-none d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Account Statement
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          View transactions and balances for a specific account.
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
            md="4"
          >
            <VSelect
              v-model="selectedAccount"
              :items="accounts"
              label="Account"
              variant="outlined"
              hide-details
            />
          </VCol>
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
      v-if="!loading && transactions.length > 0"
      class="mb-6 d-print-none"
    >
      <VCol
        cols="12"
        md="6"
      >
        <VCard class="bg-primary-lighten-1 text-white">
          <VCardText class="pa-6 d-flex justify-space-between align-center">
            <div>
              <div class="text-subtitle-1 mb-1">
                Opening Balance
              </div>
              <div class="text-h4 font-weight-bold">
                {{ formatCurrency(openingBalance) }}
              </div>
            </div>
            <VIcon
              icon="tabler-currency-dollar"
              size="48"
              class="opacity-50"
            />
          </VCardText>
        </VCard>
      </VCol>
      <VCol
        cols="12"
        md="6"
      >
        <VCard class="bg-success text-white">
          <VCardText class="pa-6 d-flex justify-space-between align-center">
            <div>
              <div class="text-subtitle-1 mb-1">
                Closing Balance
              </div>
              <div class="text-h4 font-weight-bold">
                {{ formatCurrency(closingBalance) }}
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

    <!-- Print Header -->
    <div class="d-none d-print-block text-center mb-6 mt-4">
      <h2 class="text-h5 font-weight-bold">
        Accountify Solutions
      </h2>
      <h3 class="text-h6">
        Account Statement
      </h3>
      <p class="text-medium-emphasis">
        {{ startDate }} to {{ endDate }}
        <span v-if="selectedAccount">| Account: {{ accounts.find(a => a.value === selectedAccount)?.title }}</span>
      </p>
    </div>

    <!-- Data Table -->
    <VCard
      v-if="!loading"
      flat
      class="border"
      :class="{ 'd-print-border-none': false }"
    >
      <VDataTable
        :headers="headers"
        :items="transactions"
        hover
        items-per-page="-1"
        hide-default-footer
        class="qbo-table position-relative"
      >
        <template #item.date="{ item }">
          <span class="text-medium-emphasis">{{ item.date }}</span>
        </template>
        <template #item.debit="{ item }">
          <span
            v-if="item.debit > 0"
            class="text-success font-weight-medium"
          >{{ formatCurrency(item.debit) }}</span>
          <span
            v-else
            class="text-medium-emphasis"
          >-</span>
        </template>
        <template #item.credit="{ item }">
          <span
            v-if="item.credit > 0"
            class="text-error font-weight-medium"
          >{{ formatCurrency(item.credit) }}</span>
          <span
            v-else
            class="text-medium-emphasis"
          >-</span>
        </template>
        <template #item.balance="{ item }">
          <span class="font-weight-bold">{{ formatCurrency(item.balance) }}</span>
        </template>

        <template
          v-if="transactions.length > 0"
          #body.append
        >
          <tr class="bg-surface-variant font-weight-bold">
            <td
              colspan="5"
              class="text-h6 pt-4 pb-4 px-6 text-uppercase text-right"
            >
              Closing Balance
            </td>
            <td class="text-right border-double-bottom pt-4 pb-4 px-4 text-h6 text-success">
              {{ formatCurrency(closingBalance) }}
            </td>
          </tr>
        </template>

        <template #no-data>
          <div class="pa-8 text-center text-medium-emphasis">
            <VIcon
              icon="tabler-file-report"
              size="48"
              class="mb-2 opacity-50"
            />
            <p>No transactions found for the selected account and period.</p>
          </div>
        </template>
      </VDataTable>
    </VCard>

    <MessageDialog
      v-model:is-dialog-visible="isMessageDialogVisible"
      :message="messageContent"
    />
  </div>
</template>

<style scoped>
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
