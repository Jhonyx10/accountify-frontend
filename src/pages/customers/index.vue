<script setup lang="ts">
import { $api } from '@/utils/api'
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'

// Define route meta
definePage({
  meta: {
    title: 'Customers',
  },
})

interface Customer {
  id: number
  customer_id: number
  name: string
  email: string
  contact: string
  billing_address: string
  is_active: number
  created_at: string
}

const customers = ref<Customer[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)

// Snackbar
const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref('success')

// Table headers
const headers = [
  { title: 'Customer ID', key: 'customer_id', sortable: true },
  { title: 'Name', key: 'name', sortable: true },
  { title: 'Email', key: 'email', sortable: true },
  { title: 'Contact', key: 'contact', sortable: false },
  { title: 'Status', key: 'is_active', sortable: false },
  { title: 'Created At', key: 'created_at', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch customers from API
const fetchCustomers = async () => {
  try {
    loading.value = true

    const response = await $api('/customers', {
      params: {
        page: page.value,
        per_page: itemsPerPage.value,
        search: search.value,
      },
    })

    // Handle different response structures (standard pagination or direct array)
    if (response.data && Array.isArray(response.data)) {
      customers.value = response.data
      totalItems.value = response.total || response.data.length
    }
    else {
      customers.value = response
      totalItems.value = response.length
    }
  }
  catch (error) {
    console.error('Error fetching customers:', error)
    snackbarText.value = 'Failed to load customers.'
    snackbarColor.value = 'error'
    snackbar.value = true
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCustomers()
})

// Handle search
const handleSearch = () => {
  page.value = 1
  fetchCustomers()
}

// Handle delete
const deleteDialog = ref(false)
const deletingId = ref<number | null>(null)
const deleteLoading = ref(false)

const confirmDelete = (id: number) => {
  deletingId.value = id
  deleteDialog.value = true
}

const handleDelete = async () => {
  if (!deletingId.value) return
  try {
    deleteLoading.value = true
    await $api(`/customers/${deletingId.value}`, { method: 'DELETE' })
    snackbarText.value = 'Customer deleted successfully.'
    snackbarColor.value = 'success'
    snackbar.value = true
    fetchCustomers()
  }
  catch (error) {
    console.error('Error deleting customer:', error)
    snackbarText.value = 'Failed to delete customer.'
    snackbarColor.value = 'error'
    snackbar.value = true
  }
  finally {
    deleteLoading.value = false
    deleteDialog.value = false
    deletingId.value = null
  }
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Customers
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage your customers
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        to="/customers/create"
      >
        Add Customer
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
              placeholder="Search customers..."
              prepend-inner-icon="tabler-search"
              clearable
              @keyup.enter="handleSearch"
              @click:clear="handleSearch"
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
        :items="customers"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchCustomers()"
        @update:items-per-page="itemsPerPage = $event; fetchCustomers()"
      >
        <!-- Status chip -->
        <template #item.is_active="{ item }">
          <VChip
            :color="item.is_active ? 'success' : 'error'"
            size="small"
            label
          >
            {{ item.is_active ? 'Active' : 'Inactive' }}
          </VChip>
        </template>

        <!-- Customer ID formatted -->
        <template #item.customer_id="{ item }">
          <span class="font-weight-medium">CUST-{{ String(item.customer_id).padStart(4, '0') }}</span>
        </template>

        <!-- Actions -->
        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-eye"
            variant="text"
            size="small"
            color="info"
            :to="`/customers/${item.id}`"
          />
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :to="`/customers/${item.id}/edit`"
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
        <VCardTitle class="text-h6 pt-4 px-6">
          Confirm Delete
        </VCardTitle>
        <VCardText class="px-6">
          Are you sure you want to delete this customer? This action cannot be undone.
        </VCardText>
        <VCardActions class="px-6 pb-4">
          <VSpacer />
          <VBtn
            variant="tonal"
            @click="deleteDialog = false"
          >
            Cancel
          </VBtn>
          <VBtn
            color="error"
            :loading="deleteLoading"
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
