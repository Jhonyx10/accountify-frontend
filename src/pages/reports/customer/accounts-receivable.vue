<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    title: 'Accounts Receivable',
  },
})

interface ReceivableItem {
  customerName: string
  current: number
  days1To30: number
  days31To60: number
  days61To90: number
  over90: number
  total: number
}

const loading = ref(true)
const searchCustomer = ref('')
const asOfDate = ref(new Date().toISOString().substring(0, 10))

const receivables = ref<ReceivableItem[]>([])

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showMessage = (message: string) => {
  messageContent.value = message
  isMessageDialogVisible.value = true
}

const headers = [
  { title: 'Customer', key: 'customerName', sortable: true },
  { title: 'Current', key: 'current', align: 'end' as const },
  { title: '1 - 30 Days', key: 'days1To30', align: 'end' as const },
  { title: '31 - 60 Days', key: 'days31To60', align: 'end' as const },
  { title: '61 - 90 Days', key: 'days61To90', align: 'end' as const },
  { title: '> 90 Days', key: 'over90', align: 'end' as const },
  { title: 'Total', key: 'total', align: 'end' as const },
]

const fetchReport = () => {
  loading.value = true

  // MOCK DATA
  setTimeout(() => {
    receivables.value = [
      { customerName: 'Acme Corp', current: 1500.00, days1To30: 500.00, days31To60: 0, days61To90: 0, over90: 0, total: 2000.00 },
      { customerName: 'Globex Inc', current: 0, days1To30: 0, days31To60: 1200.00, days61To90: 800.00, over90: 0, total: 2000.00 },
      { customerName: 'Initech', current: 5000.00, days1To30: 0, days31To60: 0, days61To90: 0, over90: 0, total: 5000.00 },
      { customerName: 'Stark Industries', current: 0, days1To30: 0, days31To60: 0, days61To90: 0, over90: 15000.00, total: 15000.00 },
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
  if (value === 0)
    return '-'

  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value)
}

// Filtered items based on search
const filteredReceivables = computed(() => {
  if (!searchCustomer.value)
    return receivables.value

  return receivables.value.filter(item => item.customerName.toLowerCase().includes(searchCustomer.value.toLowerCase()))
})

// Grand totals computed based on filtered data
const grandTotals = computed(() => {
  return filteredReceivables.value.reduce((acc, curr) => {
    acc.current += curr.current
    acc.days1To30 += curr.days1To30
    acc.days31To60 += curr.days31To60
    acc.days61To90 += curr.days61To90
    acc.over90 += curr.over90
    acc.total += curr.total

    return acc
  }, { current: 0, days1To30: 0, days31To60: 0, days61To90: 0, over90: 0, total: 0 })
})
</script>

<template>
  <div class="print-area">
    <!-- Page Header -->
    <div class="d-print-none d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          A/R Aging Summary
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Unpaid balances for each customer, grouped by days past due.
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

    <VCard class="mb-6 d-print-none">
      <VCardText>
        <VRow align="center">
          <VCol
            cols="12"
            md="4"
          >
            <VTextField
              v-model="searchCustomer"
              label="Search Customer"
              variant="outlined"
              hide-details
              clearable
              prepend-inner-icon="tabler-search"
            />
          </VCol>
          <VCol
            cols="12"
            md="3"
          >
            <AppDateTimePicker
              v-model="asOfDate"
              label="As of Date"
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

    <!-- Print Header -->
    <div class="d-none d-print-block text-center mb-6">
      <h2 class="text-h5 font-weight-bold">
        Accountify Solutions
      </h2>
      <h3 class="text-h6">
        A/R Aging Summary
      </h3>
      <p class="text-medium-emphasis">
        As of {{ asOfDate }}
      </p>
    </div>

    <!-- Data Table -->
    <VCard
      flat
      class="border"
      :class="{ 'd-print-border-none': false }"
    >
      <VDataTable
        :headers="headers"
        :items="filteredReceivables"
        :loading="loading"
        hover
        items-per-page="-1"
        hide-default-footer
        class="qbo-table position-relative"
      >
        <template #item.current="{ item }">
          <span :class="{ 'text-medium-emphasis': item.current === 0 }">{{ formatCurrency(item.current) }}</span>
        </template>
        <template #item.days1To30="{ item }">
          <span :class="{ 'text-medium-emphasis': item.days1To30 === 0 }">{{ formatCurrency(item.days1To30) }}</span>
        </template>
        <template #item.days31To60="{ item }">
          <span :class="{ 'text-medium-emphasis': item.days31To60 === 0, 'text-warning font-weight-bold': item.days31To60 > 0 }">{{
            formatCurrency(item.days31To60) }}</span>
        </template>
        <template #item.days61To90="{ item }">
          <span :class="{ 'text-medium-emphasis': item.days61To90 === 0, 'text-error font-weight-bold': item.days61To90 > 0 }">{{
            formatCurrency(item.days61To90) }}</span>
        </template>
        <template #item.over90="{ item }">
          <span :class="{ 'text-medium-emphasis': item.over90 === 0, 'text-error font-weight-black': item.over90 > 0 }">{{
            formatCurrency(item.over90) }}</span>
        </template>
        <template #item.total="{ item }">
          <span class="font-weight-bold">{{ formatCurrency(item.total) }}</span>
        </template>

        <template
          v-if="filteredReceivables.length > 0"
          #body.append
        >
          <tr class="bg-primary-lighten-4 font-weight-bold">
            <td class="text-h6 pt-4 pb-4 px-6">
              TOTAL
            </td>
            <td class="text-right border-double-bottom pt-4 pb-4 px-4">
              {{ formatCurrency(grandTotals.current) }}
            </td>
            <td class="text-right border-double-bottom pt-4 pb-4 px-4">
              {{ formatCurrency(grandTotals.days1To30) }}
            </td>
            <td class="text-right border-double-bottom pt-4 pb-4 px-4">
              {{ formatCurrency(grandTotals.days31To60) }}
            </td>
            <td class="text-right border-double-bottom pt-4 pb-4 px-4">
              {{ formatCurrency(grandTotals.days61To90) }}
            </td>
            <td class="text-right border-double-bottom pt-4 pb-4 px-4">
              {{ formatCurrency(grandTotals.over90) }}
            </td>
            <td class="text-right border-double-bottom pt-4 pb-4 px-4 text-primary text-h6">
              {{ formatCurrency(grandTotals.total) }}
            </td>
          </tr>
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
