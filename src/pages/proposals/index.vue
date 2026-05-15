<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useApi } from '@/composables/useApi'

// Define route meta
definePage({
  meta: {
    title: 'Proposals',
  },
})

interface Customer {
  id: number
  name: string
  email: string
}

interface Proposal {
  id: number
  proposal_id: number
  customer_id: number
  issue_date: string
  due_date: string | null
  status: number
  status_label: string
  is_convert: number
  converted_invoice_id: number
  subtotal: number
  total_tax: number
  grand_total: number
  customer: Customer | null
  products_count: number
}

const proposals = ref<Proposal[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)
const deleteDialog = ref(false)
const deleteTargetId = ref<number | null>(null)
const deleting = ref(false)
const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref('success')

const statusOptions = [
  { title: 'All Statuses', value: null },
  { title: 'Draft', value: '0' },
  { title: 'Sent', value: '1' },
  { title: 'Accepted', value: '2' },
  { title: 'Declined', value: '3' },
]

// Table headers
const headers = [
  { title: 'Proposal #', key: 'proposal_id', sortable: true },
  { title: 'Customer', key: 'customer', sortable: false },
  { title: 'Issue Date', key: 'issue_date', sortable: true },
  { title: 'Amount', key: 'grand_total', sortable: true },
  { title: 'Status', key: 'status_label', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false, align: 'center' as const },
]

// Fetch proposals from API
const fetchProposals = async () => {
  try {
    loading.value = true

    const params = new URLSearchParams()
    params.append('page', page.value.toString())
    params.append('per_page', itemsPerPage.value.toString())

    if (search.value) {
      params.append('search', search.value)
    }

    if (selectedStatus.value !== null && selectedStatus.value !== '') {
      params.append('status', selectedStatus.value)
    }

    const { data, error } = await useApi(`/proposals?${params.toString()}`).json()

    if (error.value) {
      showSnackbar('Failed to load proposals', 'error')
      return
    }

    const response = data.value
    proposals.value = response.data || []
    totalItems.value = response.meta?.total || response.data?.length || 0
  }
  catch (err) {
    console.error('Error fetching proposals:', err)
    showSnackbar('Failed to load proposals', 'error')
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchProposals()
})

// Handle search
const handleSearch = () => {
  page.value = 1
  fetchProposals()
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
    const { error } = await useApi(`/proposals/${deleteTargetId.value}`, {
      method: 'DELETE',
    }).json()

    if (error.value) {
      showSnackbar('Failed to delete proposal', 'error')
      return
    }

    showSnackbar('Proposal deleted successfully', 'success')
    fetchProposals()
  }
  catch (err) {
    console.error('Error deleting proposal:', err)
    showSnackbar('Failed to delete proposal', 'error')
  }
  finally {
    deleting.value = false
    deleteDialog.value = false
    deleteTargetId.value = null
  }
}

// Status Color Mapper
const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    Draft: 'secondary',
    Sent: 'info',
    Accepted: 'success',
    Declined: 'error',
  }

  return map[status] || 'primary'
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
          Proposals / Estimates
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage and track estimates sent to customers
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        to="/proposals/create"
      >
        Create Proposal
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
              placeholder="Search proposals..."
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
        :items="proposals"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchProposals()"
        @update:items-per-page="itemsPerPage = $event; fetchProposals()"
      >
        <template #item.proposal_id="{ item }">
          <RouterLink
            :to="`/proposals/${item.id}`"
            class="text-primary font-weight-medium text-decoration-none"
          >
            #PROP{{ String(item.proposal_id).padStart(5, '0') }}
          </RouterLink>
        </template>

        <template #item.customer="{ item }">
          {{ item.customer?.name || 'N/A' }}
        </template>

        <template #item.grand_total="{ item }">
          <span class="font-weight-medium">₱{{ item.grand_total?.toFixed(2) || '0.00' }}</span>
        </template>

        <template #item.status_label="{ item }">
          <VChip
            :color="getStatusColor(item.status_label)"
            size="small"
            class="text-uppercase"
          >
            {{ item.status_label }}
          </VChip>
          <VChip
            v-if="item.is_convert"
            color="success"
            variant="outlined"
            size="x-small"
            class="ml-1"
          >
            Converted
          </VChip>
        </template>

        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-eye"
            variant="text"
            size="small"
            color="info"
            :to="`/proposals/${item.id}`"
          />
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :disabled="item.is_convert === 1"
            :to="`/proposals/${item.id}/edit`"
          />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            :disabled="item.is_convert === 1"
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
          Delete Proposal
        </VCardTitle>
        <VCardText>
          Are you sure you want to delete this proposal? This action cannot be undone.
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
