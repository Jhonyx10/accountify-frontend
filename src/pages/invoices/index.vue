<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useApi } from '@/composables/useApi'

definePage({
  meta: {
    title: 'Invoices',
  },
})

interface Customer {
  id: number
  name: string
  email: string
}

interface Invoice {
  id: number
  invoice_id: string
  customer_id: number
  issue_date: string
  due_date: string | null
  status: number
  subtotal: number
  total_tax: number
  grand_total: number
  customer: Customer | null
}

const invoices = ref<Invoice[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<number | null>(null)
const deleteDialog = ref(false)
const deleteTargetId = ref<number | null>(null)
const deleting = ref(false)
const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref('success')

const statusOptions = [
  { title: 'All Statuses', value: null },
  { title: 'Draft', value: 0 },
  { title: 'Sent', value: 1 },
  { title: 'Partially Paid', value: 3 },
  { title: 'Paid', value: 2 },
]

// Table headers
const headers = [
  { title: 'Invoice #', key: 'invoice_id', sortable: true },
  { title: 'Customer', key: 'customer', sortable: false },
  { title: 'Issue Date', key: 'issue_date', sortable: true },
  { title: 'Due Date', key: 'due_date', sortable: true },
  { title: 'Amount', key: 'grand_total', sortable: true },
  { title: 'Status', key: 'status_label', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false, align: 'center' as const },
]

// Fetch invoices from API
const fetchInvoices = async () => {
  try {
    loading.value = true

    const params = new URLSearchParams()
    params.append('page', page.value.toString())
    params.append('per_page', itemsPerPage.value.toString())

    if (search.value) {
      params.append('search', search.value)
    }

    if (selectedStatus.value !== null && selectedStatus.value !== undefined) {
      params.append('status', selectedStatus.value.toString())
    }

    const { data, error } = await useApi(`/invoices?${params.toString()}`).json()

    if (error.value) {
      showSnackbar('Failed to load invoices', 'error')
      return
    }

    const response = data.value
    invoices.value = response.data || []
    totalItems.value = response.meta?.total || response.data?.length || 0
  }
  catch (err) {
    console.error('Error fetching invoices:', err)
    showSnackbar('Failed to load invoices', 'error')
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchInvoices()
})

// Handle search
const handleSearch = () => {
  page.value = 1
  fetchInvoices()
}

// Handle delete
const confirmDelete = (id: number) => {
  deleteTargetId.value = id
  deleteDialog.value = true
}

const handleDelete = async () => {
  if (!deleteTargetId.value) return

  deleting.value = true
  try {
    const { error } = await useApi(`/invoices/${deleteTargetId.value}`, {
      method: 'DELETE',
    }).json()

    if (error.value) {
      showSnackbar('Failed to delete invoice', 'error')
      return
    }

    showSnackbar('Invoice deleted successfully', 'success')
    fetchInvoices()
  }
  catch (err) {
    console.error('Error deleting invoice:', err)
    showSnackbar('Failed to delete invoice', 'error')
  }
  finally {
    deleting.value = false
    deleteDialog.value = false
    deleteTargetId.value = null
  }
}

const getStatusLabel = (status: number) => {
  const map: Record<number, string> = {
    0: 'Draft',
    1: 'Sent',
    2: 'Paid',
    3: 'Partially Paid',
  }

  return map[status] || 'Unknown'
}

// Status Color Mapper
const getStatusColor = (status: number) => {
  const map: Record<number, string> = {
    0: 'secondary', // Draft
    1: 'info',      // Sent
    2: 'success',   // Paid
    3: 'warning',   // Partially Paid
  }

  return map[status] || 'primary'
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(value || 0)
}

const showSnackbar = (text: string, color: string = 'success') => {
  snackbarText.value = text
  snackbarColor.value = color
  snackbar.value = true
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Invoices
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage and track your invoices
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

    <!-- Filters -->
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
              hide-details
              @keyup.enter="handleSearch"
              @click:clear="handleSearch"
            />
          </VCol>
          <VCol
            cols="12"
            md="3"
          >
            <VSelect
              v-model="selectedStatus"
              :items="statusOptions"
              item-title="title"
              item-value="value"
              label="Status"
              placeholder="All Statuses"
              clearable
              hide-details
              @update:model-value="handleSearch"
            />
          </VCol>
          <VCol
            cols="12"
            md="2"
          >
            <VBtn
              color="primary"
              block
              @click="handleSearch"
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
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchInvoices()"
        @update:items-per-page="itemsPerPage = $event; fetchInvoices()"
      >
        <template #item.invoice_id="{ item }">
          <RouterLink
            :to="`/invoices/${item.id}`"
            class="text-primary font-weight-medium text-decoration-none"
          >
            #INV{{ String(item.invoice_id).padStart(5, '0') }}
          </RouterLink>
        </template>

        <template #item.customer="{ item }">
          {{ item.customer?.name || 'N/A' }}
        </template>

        <template #item.grand_total="{ item }">
          <span class="font-weight-medium">{{ formatCurrency(item.grand_total) }}</span>
        </template>

        <template #item.status_label="{ item }">
          <VChip
            :color="getStatusColor(item.status)"
            size="small"
            class="text-uppercase"
          >
            {{ getStatusLabel(item.status) }}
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
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            @click="confirmDelete(item.id)"
          />
        </template>
      </VDataTable>
    </VCard>

    <!-- Delete Confirmation Dialog -->
    <VDialog
      v-model="deleteDialog"
      max-width="420"
    >
      <VCard>
        <VCardTitle class="text-h5 pa-6">
          Delete Invoice
        </VCardTitle>
        <VCardText>
          Are you sure you want to delete this invoice? This action cannot be undone.
        </VCardText>
        <VCardActions class="pa-6 pt-0">
          <VSpacer />
          <VBtn
            color="secondary"
            variant="tonal"
            @click="deleteDialog = false"
          >
            Cancel
          </VBtn>
          <VBtn
            color="error"
            :loading="deleting"
            @click="handleDelete"
          >
            Delete
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Snackbar -->
    <VSnackbar
      v-model="snackbar"
      :color="snackbarColor"
      :timeout="3000"
    >
      {{ snackbarText }}
    </VSnackbar>
  </div>
</template>
