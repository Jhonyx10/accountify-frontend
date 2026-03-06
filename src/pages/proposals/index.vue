<script setup lang="ts">
import { onMounted, ref } from 'vue'

// Define route meta
definePage({
  meta: {
    title: 'Proposals',
  },
})

interface Proposal {
  id: number
  proposal_id: string
  customer_name: string
  issue_date: string
  due_date: string
  amount: number
  status: string // e.g., 'Draft', 'Sent', 'Accepted', 'Declined'
}

const proposals = ref<Proposal[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)

const statusOptions = ['All', 'Draft', 'Sent', 'Accepted', 'Declined']

// Table headers
const headers = [
  { title: 'Proposal', key: 'proposal_id', sortable: true },
  { title: 'Customer', key: 'customer_name', sortable: true },
  { title: 'Issue Date', key: 'issue_date', sortable: true },
  { title: 'Amount', key: 'amount', sortable: true },
  { title: 'Status', key: 'status', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch proposals
const fetchProposals = async () => {
  try {
    loading.value = true

    // TODO: Replace with actual API call

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))

    // Mock data
    let data = [
      {
        id: 1,
        proposal_id: '#PROP00001',
        customer_name: 'John Doe',
        issue_date: '2024-03-01',
        due_date: '2024-03-15',
        amount: 1500.00,
        status: 'Sent',
      },
      {
        id: 2,
        proposal_id: '#PROP00002',
        customer_name: 'Tech Hardware Co',
        issue_date: '2024-03-05',
        due_date: '2024-03-20',
        amount: 4500.00,
        status: 'Accepted',
      },
      {
        id: 3,
        proposal_id: '#PROP00003',
        customer_name: 'ABC Supplies',
        issue_date: '2024-03-10',
        due_date: '2024-03-25',
        amount: 800.00,
        status: 'Draft',
      },
    ]

    if (selectedStatus.value && selectedStatus.value !== 'All')
      data = data.filter(p => p.status === selectedStatus.value)

    proposals.value = data
    totalItems.value = data.length
  }
  catch (error) {
    console.error('Error fetching proposals:', error)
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
const handleDelete = (id: number) => {
  if (confirm('Are you sure you want to delete this proposal?')) {
    // TODO: Implement delete API call
    console.log('Delete proposal:', id)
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
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Proposals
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
              label="Status"
              placeholder="All Statuses"
              clearable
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
              class="mt-1"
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
            {{ item.proposal_id }}
          </RouterLink>
        </template>

        <template #item.amount="{ item }">
          ₱{{ item.amount.toFixed(2) }}
        </template>

        <template #item.status="{ item }">
          <VChip
            :color="getStatusColor(item.status)"
            size="small"
            class="text-uppercase"
          >
            {{ item.status }}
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
            :to="`/proposals/${item.id}/edit`"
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
