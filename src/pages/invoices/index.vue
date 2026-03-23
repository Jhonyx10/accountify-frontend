<script setup lang="ts">
import { $api } from '@/utils/api'
import { onMounted, ref } from 'vue'

definePage({
  meta: {
    title: 'Invoices',
  },
})

interface Invoice {
  id: number
  invoice_id: string
  customer_name: string
  issue_date: string
  due_date: string
  total_amount: number
  status: string
}

const invoices = ref<Invoice[]>([])
const loading = ref(true)
const search = ref('')
const statusFilter = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)

const headers = [
  { title: 'Invoice ID', key: 'invoice_id', sortable: true },
  { title: 'Customer', key: 'customer_name', sortable: true },
  { title: 'Issue Date', key: 'issue_date', sortable: true },
  { title: 'Due Date', key: 'due_date', sortable: true },
  { title: 'Amount', key: 'total_amount', sortable: true },
  { title: 'Status', key: 'status', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

const statusOptions = [
  { title: 'All', value: '' },
  { title: 'Draft', value: 'draft' },
  { title: 'Sent', value: 'sent' },
  { title: 'Paid', value: 'paid' },
  { title: 'Overdue', value: 'overdue' },
]

const fetchInvoices = async () => {
  try {
    loading.value = true

    const response = await $api('/invoices', {
      params: {
        page: page.value,
        per_page: itemsPerPage.value,
        search: search.value,
        status: statusFilter.value,
      },
    })

    if (response.data && Array.isArray(response.data)) {
      invoices.value = response.data
      totalItems.value = response.meta?.total || response.total || response.data.length
    }
    else {
      invoices.value = response
      totalItems.value = response.length
    }
  }
  catch (error) {
    console.error('Error fetching invoices:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchInvoices()
})

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(value)
}

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    draft: 'secondary',
    sent: 'info',
    paid: 'success',
    overdue: 'error',
  }

  return colors[status] || 'secondary'
}
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Invoices
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage your invoices
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        to="/invoices/create"
      >
        Create Invoice
      </VBtn>
    </div>

    <VCard class="mb-6">
      <VCardText>
        <VRow>
          <VCol
            cols="12"
            md="4"
          >
            <VTextField
              v-model="search"
              placeholder="Search invoices..."
              prepend-inner-icon="tabler-search"
              clearable
              @keyup.enter="fetchInvoices"
            />
          </VCol>
          <VCol
            cols="12"
            md="3"
          >
            <VSelect
              v-model="statusFilter"
              :items="statusOptions"
              label="Status"
              @update:model-value="fetchInvoices"
            />
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <VCard>
      <VDataTable
        :headers="headers"
        :items="invoices"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
      >
        <template #item.total_amount="{ item }">
          {{ formatCurrency(item.total_amount) }}
        </template>
        <template #item.status="{ item }">
          <VChip
            :color="getStatusColor(item.status)"
            size="small"
          >
            {{ item.status.toUpperCase() }}
          </VChip>
        </template>
        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-eye"
            variant="text"
            size="small"
            color="info"
            :to="`/invoices/${item.id}`"
          />
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :to="`/invoices/${item.id}/edit`"
          />
        </template>
      </VDataTable>
    </VCard>
  </div>
</template>
