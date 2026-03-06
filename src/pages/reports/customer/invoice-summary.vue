<script setup lang="ts">
import { onMounted, ref } from 'vue'

definePage({
  meta: {
    title: 'Invoice Summary',
  },
})

interface InvoiceSummary {
  invoiceNumber: string
  customerName: string
  issueDate: string
  dueDate: string
  amount: number
  status: string
}

const loading = ref(true)
const invoices = ref<InvoiceSummary[]>([])
const search = ref('')
const selectedStatus = ref<string | null>(null)

const statusOptions = ['All', 'Draft', 'Sent', 'Paid', 'Overdue']

const headers = [
  { title: 'Invoice Number', key: 'invoiceNumber', sortable: true },
  { title: 'Customer', key: 'customerName', sortable: true },
  { title: 'Issue Date', key: 'issueDate', sortable: true },
  { title: 'Due Date', key: 'dueDate', sortable: true },
  { title: 'Amount', key: 'amount', align: 'end' as const },
  { title: 'Status', key: 'status', align: 'center' as const },
]

const fetchReport = () => {
  loading.value = true

  // MOCK DATA
  setTimeout(() => {
    let data: InvoiceSummary[] = [
      { invoiceNumber: 'INV-26-001', customerName: 'Acme Corp', issueDate: '2026-03-01', dueDate: '2026-03-15', amount: 5000.00, status: 'Sent' },
      { invoiceNumber: 'INV-26-002', customerName: 'Globex Inc', issueDate: '2026-02-15', dueDate: '2026-03-01', amount: 2500.00, status: 'Overdue' },
      { invoiceNumber: 'INV-26-003', customerName: 'Initech', issueDate: '2026-03-05', dueDate: '2026-03-20', amount: 15000.00, status: 'Draft' },
      { invoiceNumber: 'INV-26-004', customerName: 'Umbrella Corp', issueDate: '2026-01-10', dueDate: '2026-01-25', amount: 8000.00, status: 'Paid' },
      { invoiceNumber: 'INV-26-005', customerName: 'Stark Industries', issueDate: '2026-03-04', dueDate: '2026-03-19', amount: 45000.00, status: 'Sent' },
    ]

    if (search.value) {
      const q = search.value.toLowerCase()

      data = data.filter(i =>
        i.invoiceNumber.toLowerCase().includes(q)
                || i.customerName.toLowerCase().includes(q),
      )
    }

    if (selectedStatus.value && selectedStatus.value !== 'All')
      data = data.filter(i => i.status === selectedStatus.value)

    invoices.value = data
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

const getStatusColor = (status: string) => {
  if (status === 'Paid')
    return 'success'
  if (status === 'Draft')
    return 'secondary'
  if (status === 'Overdue')
    return 'error'

  return 'primary' // Sent
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Invoice Summary
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          A summary of all invoices issued to customers.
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
        <VRow align="center">
          <VCol
            cols="12"
            md="4"
          >
            <VTextField
              v-model="search"
              label="Search Accounts (Number, Customer)"
              variant="outlined"
              hide-details
              prepend-inner-icon="tabler-search"
              clearable
            />
          </VCol>
          <VCol
            cols="12"
            md="3"
          >
            <VSelect
              v-model="selectedStatus"
              :items="statusOptions"
              label="Status"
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
              Search
            </VBtn>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Data Table -->
    <VCard>
      <VDataTable
        :headers="headers"
        :items="invoices"
        :loading="loading"
        hover
      >
        <template #item.invoiceNumber="{ item }">
          <span class="font-weight-bold text-primary">{{ item.invoiceNumber }}</span>
        </template>
        <template #item.customerName="{ item }">
          <span class="font-weight-medium">{{ item.customerName }}</span>
        </template>
        <template #item.amount="{ item }">
          {{ formatCurrency(item.amount) }}
        </template>
        <template #item.status="{ item }">
          <VChip
            :color="getStatusColor(item.status)"
            size="small"
          >
            {{ item.status }}
          </VChip>
        </template>
      </VDataTable>
    </VCard>
  </div>
</template>
