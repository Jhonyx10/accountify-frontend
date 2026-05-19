<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useApi } from '@/composables/useApi'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'
import { useModulePermission } from '@/plugins/casl/index'

definePage({
  meta: {
    title: 'Contracts',
  },
})


const { canManage } = useModulePermission()
interface Contract {
  id: number
  subject: string
  customer_name: string
  type_name: string
  value: number
  start_date: string
  end_date: string
  edit_status: string // pending, accepted, declined
  customer_id: number
  type_id: number
}

const contracts = ref<Contract[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)
const selectedCustomer = ref<number | null>(null)
const selectedType = ref<number | null>(null)

const isConfirmDialogVisible = ref(false)
const contractIdToDelete = ref<number | null>(null)

const customers = ref<{ title: string; value: number }[]>([])
const contractTypes = ref<{ title: string; value: number }[]>([])

const statusOptions = [
  { title: 'Pending', value: 'pending' },
  { title: 'Accepted', value: 'accepted' },
  { title: 'Declined', value: 'declined' },
]

const headers = [
  { title: 'Subject', key: 'subject', sortable: true },
  { title: 'Customer', key: 'customer_name', sortable: true },
  { title: 'Type', key: 'type_name', sortable: true },
  { title: 'Value', key: 'value', sortable: true },
  { title: 'Duration', key: 'duration', sortable: false },
  { title: 'Status', key: 'edit_status', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

const fetchCustomers = async () => {
  const { data, error } = await useApi('/customers?per_page=100').get().json()
  if (!error.value && data.value) {
    customers.value = data.value.data.map((item: any) => ({
      title: item.name,
      value: item.id,
    }))
  }
}

const fetchContractTypes = async () => {
  const { data, error } = await useApi('/contract-types?per_page=100').get().json()
  if (!error.value && data.value) {
    contractTypes.value = data.value.data.map((item: any) => ({
      title: item.name,
      value: item.id,
    }))
  }
}

// Fetch items
const fetchContracts = async () => {
  try {
    loading.value = true

    // Fetch all records for frontend filtering
    const params = new URLSearchParams()
    params.append('per_page', '1000') // Fetch a large batch to simulate "all"

    const endpoint = `/contracts?${params.toString()}`

    const { data, error } = await useApi(endpoint).get().json()

    // Log this to your console to see what the API is actually returning!
    console.log('API Response:', data.value)

    if (!error.value && data.value) {
      // Accessing data.value.data because your JSON shows the array is nested inside a "data" key
      contracts.value = data.value.data.map((item: any) => ({
        id: item.id,
        subject: item.subject,
        customer_name: item.customer_data?.name || 'N/A',
        type_name: item.type_data?.name || 'N/A',
        value: item.value,
        start_date: item.start_date,
        end_date: item.end_date,
        edit_status: item.edit_status,
        customer_id: item.customer, // Map ID for filtering
        type_id: item.type, // Map ID for filtering
      }))
      totalItems.value = contracts.value.length
    }
  }
  catch (err) {
    console.error('Error fetching contracts:', err)
  }
  finally {
    loading.value = false
  }
}

const filteredContracts = computed(() => {
  let result = [...contracts.value]

  // Search filter
  if (search.value) {
    const query = search.value.toLowerCase()
    result = result.filter(item =>
      item.subject.toLowerCase().includes(query) ||
      item.customer_name.toLowerCase().includes(query) ||
      item.type_name.toLowerCase().includes(query)
    )
  }

  // Status filter
  if (selectedStatus.value) {
    result = result.filter(item => item.edit_status === selectedStatus.value)
  }

  // Customer filter
  if (selectedCustomer.value) {
    // We compare with item.customer_id if available, but currently Contract interface doesn't have it.
    // However, the API returns it. Let's ensure it's mapped.
    result = result.filter(item => item.customer_id === selectedCustomer.value)
  }

  // Type filter
  if (selectedType.value) {
    result = result.filter(item => item.type_id === selectedType.value)
  }

  return result
})

const customerSearch = ref('')
const filteredCustomers = computed(() => {
  if (!customerSearch.value) return customers.value

  return customers.value.filter(customer =>
    customer.title.toLowerCase().includes(customerSearch.value.toLowerCase())
  )
})

onMounted(() => {
  fetchContracts()
  fetchCustomers()
  fetchContractTypes()
})

const handleSearch = () => {
  page.value = 1
  fetchContracts()
}

const handleDelete = (id: number) => {
  contractIdToDelete.value = id
  isConfirmDialogVisible.value = true
}

const confirmDelete = async (confirmed: boolean) => {
  if (!confirmed || !contractIdToDelete.value) return

  try {
    const { error } = await useApi(`/contracts/${contractIdToDelete.value}`).delete().json()
    if (!error.value) {
      fetchContracts()
    }
  }
  catch (e) {
    console.error('Delete error:', e)
  }
  finally {
    contractIdToDelete.value = null
  }
}

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    accepted: 'success',
    declined: 'error',
  }

  return map[status] || 'secondary'
}

const handleFilter = () => {
  // Now just a placeholder or fetch refresh
  fetchContracts()
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Contracts
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage service agreements and customer contracts.
        </p>
      </div>
      <VBtn color="primary" prepend-icon="tabler-plus" to="/contracts/create" :disabled="!canManage('contract')">
        Create Contract
      </VBtn>
    </div>

    <!-- Filters -->
    <VCard class="mb-6">
      <VCardText>
        <VRow>
          <VCol cols="12" md="3">
            <VTextField v-model="search" placeholder="Search locally..." prepend-inner-icon="tabler-search" clearable />
          </VCol>
          <VCol cols="12" md="3">
            <VSelect v-model="selectedCustomer" :items="filteredCustomers" label="Customer" placeholder="All Customers"
              clearable :menu-props="{ closeOnContentClick: false }">
              <template #prepend-item>
                <div class="pa-2">
                  <VTextField v-model="customerSearch" placeholder="Search customer..."
                    prepend-inner-icon="tabler-search" clearable density="compact" hide-details @click.stop
                    @keydown.stop @mousedown.stop />
                </div>
                <VDivider class="mt-2" />
              </template>
            </VSelect>
          </VCol>
          <VCol cols="12" md="2">
            <VSelect v-model="selectedType" :items="contractTypes" label="Type" placeholder="All Types" clearable />
          </VCol>
          <VCol cols="12" md="2">
            <VSelect v-model="selectedStatus" :items="statusOptions" label="Status" placeholder="All Statuses"
              clearable />
          </VCol>
          <VCol cols="12" md="2">
            <VBtn color="primary" block class="mt-1" @click="fetchContracts">
              Refresh
            </VBtn>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Confirm Dialog -->
    <ConfirmDialog v-model:is-dialog-visible="isConfirmDialogVisible"
      confirmation-question="Are you sure you want to delete this contract?" confirm-title="Deleted!"
      confirm-msg="Contract has been deleted successfully." cancel-title="Cancelled"
      cancel-msg="Contract deletion cancelled." @confirm="confirmDelete" />

    <!-- Data Table -->
    <VCard>
      <VDataTable :headers="headers as any" :items="filteredContracts" :loading="loading"
        v-model:items-per-page="itemsPerPage" v-model:page="page">
        <template #item.subject="{ item }">
          <div class="d-flex flex-column">
            <RouterLink :to="`/contracts/${item.id}`" class="text-primary font-weight-medium text-decoration-none">
              {{ item.subject }}
            </RouterLink>
          </div>
        </template>

        <template #item.customer_name="{ item }">
          <div class="font-weight-medium">
            {{ item.customer_name }}
          </div>
        </template>

        <template #item.value="{ item }">
          <span class="font-weight-medium">₱{{ Number(item.value).toLocaleString('en-PH', { minimumFractionDigits: 2 })
          }}</span>
        </template>

        <template #item.duration="{ item }">
          <span class="text-body-2">{{ item.start_date }} <span class="text-medium-emphasis mx-1">to</span> {{
            item.end_date }}</span>
        </template>

        <template #item.edit_status="{ item }">
          <VChip :color="getStatusColor(item.edit_status)" size="small" class="text-capitalize font-weight-bold">
            {{ item.edit_status }}
          </VChip>
        </template>

        <template #item.actions="{ item }">
          <VBtn icon="tabler-eye" variant="text" size="small" color="info" :to="`/contracts/${item.id}`" />
          <VBtn icon="tabler-edit" variant="text" size="small" color="warning" :to="`/contracts/${item.id}/edit`" :disabled="!canManage('contract')" />
          <VBtn icon="tabler-trash" variant="text" size="small" color="error" @click="handleDelete(item.id)" :disabled="!canManage('contract')" />
        </template>
      </VDataTable>
    </VCard>
  </div>
</template>
