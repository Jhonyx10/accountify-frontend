<script setup lang="ts">
import { onMounted, ref } from 'vue'

definePage({
  meta: {
    title: 'Collection Report',
  },
})

interface CollectionItem {
  invoiceNumber: string
  customerName: string
  dueDate: string
  daysOverdue: number
  amountDue: number
  status: string
}

const loading = ref(true)
const collections = ref<CollectionItem[]>([])
const search = ref('')

const headers = [
  { title: 'Invoice Number', key: 'invoiceNumber', sortable: true },
  { title: 'Customer', key: 'customerName', sortable: true },
  { title: 'Due Date', key: 'dueDate', sortable: true },
  { title: 'Days Overdue', key: 'daysOverdue', align: 'end' as const },
  { title: 'Amount Due', key: 'amountDue', align: 'end' as const },
  { title: 'Status', key: 'status', align: 'center' as const },
]

const fetchReport = () => {
  loading.value = true

  // MOCK DATA
  setTimeout(() => {
    let data: CollectionItem[] = [
      { invoiceNumber: 'INV-26-002', customerName: 'Globex Inc', dueDate: '2026-03-01', daysOverdue: 4, amountDue: 2500.00, status: 'First Notice' },
      { invoiceNumber: 'INV-25-150', customerName: 'Initech', dueDate: '2026-01-15', daysOverdue: 49, amountDue: 4500.00, status: 'Second Notice' },
      { invoiceNumber: 'INV-25-080', customerName: 'Stark Industries', dueDate: '2025-11-20', daysOverdue: 105, amountDue: 15000.00, status: 'Collection Agency' },
    ]

    if (search.value) {
      const q = search.value.toLowerCase()

      data = data.filter(c =>
        c.invoiceNumber.toLowerCase().includes(q)
                || c.customerName.toLowerCase().includes(q),
      )
    }

    collections.value = data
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
  if (status === 'First Notice')
    return 'warning'
  if (status === 'Second Notice')
    return 'error'
  if (status === 'Collection Agency')
    return 'black'

  return 'primary'
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Collection Report
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Overdue invoices that require follow-up and collection efforts.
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
              label="Search Collections (Number, Customer)"
              variant="outlined"
              hide-details
              prepend-inner-icon="tabler-search"
              clearable
              @click:clear="fetchReport"
              @keyup.enter="fetchReport"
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
        :items="collections"
        :loading="loading"
        hover
      >
        <template #item.invoiceNumber="{ item }">
          <span class="font-weight-bold text-primary">{{ item.invoiceNumber }}</span>
        </template>
        <template #item.daysOverdue="{ item }">
          <span class="text-error font-weight-bold">{{ item.daysOverdue }} days</span>
        </template>
        <template #item.amountDue="{ item }">
          <span class="font-weight-bold">{{ formatCurrency(item.amountDue) }}</span>
        </template>
        <template #item.status="{ item }">
          <VChip
            :color="getStatusColor(item.status)"
            size="small"
          >
            {{ item.status }}
          </VChip>
        </template>
        <template #no-data>
          <div class="pa-8 text-center text-medium-emphasis">
            <VIcon
              icon="tabler-check"
              size="48"
              class="mb-2 opacity-50 text-success"
            />
            <p>Hooray! No invoices are currently overdue for collection.</p>
          </div>
        </template>
      </VDataTable>
    </VCard>
  </div>
</template>
