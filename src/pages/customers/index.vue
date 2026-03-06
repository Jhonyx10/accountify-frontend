<script setup lang="ts">
import { onMounted, ref } from 'vue'

// Define route meta
definePage({
  meta: {
    title: 'Customers',
  },
})

interface Customer {
  id: number
  customer_id: string
  name: string
  email: string
  contact: string
  billing_address: string
  created_at: string
}

const customers = ref<Customer[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)

// Table headers
const headers = [
  { title: 'Customer ID', key: 'customer_id', sortable: true },
  { title: 'Name', key: 'name', sortable: true },
  { title: 'Email', key: 'email', sortable: true },
  { title: 'Contact', key: 'contact', sortable: false },
  { title: 'Created At', key: 'created_at', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch customers
const fetchCustomers = async () => {
  try {
    loading.value = true

    // TODO: Replace with actual API call
    // const response = await fetch(`http://localhost:8000/api/customers?page=${page.value}&per_page=${itemsPerPage.value}&search=${search.value}`)
    // const data = await response.json()

    // Mock data for now
    customers.value = [
      {
        id: 1,
        customer_id: 'CUST-0001',
        name: 'John Doe',
        email: 'john@example.com',
        contact: '+1234567890',
        billing_address: '123 Main St, New York, NY',
        created_at: '2024-01-15',
      },
      {
        id: 2,
        customer_id: 'CUST-0002',
        name: 'Jane Smith',
        email: 'jane@example.com',
        contact: '+1234567891',
        billing_address: '456 Oak Ave, Los Angeles, CA',
        created_at: '2024-01-20',
      },
    ]
    totalItems.value = 2
  }
  catch (error) {
    console.error('Error fetching customers:', error)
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
const handleDelete = (id: number) => {
  if (confirm('Are you sure you want to delete this customer?')) {
    // TODO: Implement delete API call
    console.log('Delete customer:', id)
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
            @click="handleDelete(item.id)"
          />
        </template>
      </VDataTable>
    </VCard>
  </div>
</template>
