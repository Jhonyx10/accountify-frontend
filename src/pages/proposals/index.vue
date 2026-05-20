<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'
import { useSnackbar } from '@/composables/useSnackbar'
import { useModulePermission } from '@/plugins/casl/index'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'

definePage({
  meta: {
    title: 'Proposals',
  },
})

const { canManage } = useModulePermission()
const { showSnackbar } = useSnackbar()

interface Proposal {
  id: number
  proposal_id: string
  customer?: { id: number; name: string }
  issue_date: string
  due_date: string
  status: number
  amount: number
}

const proposals = ref<Proposal[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)
const isDeleteDialogVisible = ref(false)
const proposalToDelete = ref<number | null>(null)

const statusOptions = ['All', 'Draft', 'Sent', 'Accepted', 'Declined']

// Table headers
const headers = [
  { title: 'Proposal #', key: 'proposal_id', sortable: true },
  { title: 'Customer', key: 'customer.name', sortable: true },
  { title: 'Issue Date', key: 'issue_date', sortable: true },
  { title: 'Valid Until', key: 'due_date', sortable: true },
  { title: 'Status', key: 'status', sortable: true },
  { title: 'Total Amount', key: 'amount', sortable: true, align: 'end' },
  { title: 'Actions', key: 'actions', sortable: false },
]

const fetchProposals = async () => {
  try {
    loading.value = true

    const response = await $api('/proposals', {
      params: {
        page: page.value,
        per_page: itemsPerPage.value,
        search: search.value,
        status: selectedStatus.value && selectedStatus.value !== 'All'
          ? statusOptions.indexOf(selectedStatus.value) - 1
          : undefined,
      },
    })

    proposals.value = response.data
    totalItems.value = response.meta.total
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

const handleSearch = () => {
  page.value = 1
  fetchProposals()
}

const handleDelete = (id: number) => {
  proposalToDelete.value = id
  isDeleteDialogVisible.value = true
}

const confirmDelete = async (confirmed: boolean) => {
  if (confirmed && proposalToDelete.value) {
    try {
      await $api(`/proposals/${proposalToDelete.value}`, { method: 'DELETE' })
      showSnackbar('Proposal deleted successfully')
      fetchProposals()
    }
    catch (error) {
      console.error('Error deleting proposal:', error)
    }
  }
}

const getStatusColor = (statusValue: number) => {
  const map: Record<number, string> = {
    0: 'secondary', // Draft
    1: 'info', // Sent
    2: 'success', // Accepted
    3: 'error', // Declined
  }

  return map[statusValue] || 'secondary'
}

const getStatusLabel = (statusValue: number) => {
  const map: Record<number, string> = {
    0: 'Draft',
    1: 'Sent',
    2: 'Accepted',
    3: 'Declined',
  }

  return map[statusValue] || 'Draft'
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
          Manage your Estimates and Client Proposals
        </p>
      </div>
      <VBtn color="primary" prepend-icon="tabler-plus" to="/proposals/create" :disabled="!canManage('proposals')">
        Create Proposal
      </VBtn>
    </div>

    <!-- Filters -->
    <VCard class="mb-6">
      <VCardText>
        <VRow>
          <VCol cols="12" md="4">
            <VTextField v-model="search" placeholder="Search proposal or customer..." prepend-inner-icon="tabler-search"
              clearable @keyup.enter="handleSearch" @click:clear="handleSearch" />
          </VCol>
          <VCol cols="12" md="3">
            <VSelect v-model="selectedStatus" :items="statusOptions" label="Status" placeholder="All Statuses" clearable
              @update:model-value="handleSearch" />
          </VCol>
          <VCol cols="12" md="2">
            <VBtn color="primary" block class="mt-1" @click="handleSearch">
              Search
            </VBtn>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Data Table -->
    <VCard>
      <VDataTable :headers="headers as any" :items="proposals" :loading="loading" :items-per-page="itemsPerPage"
        :page="page" :items-length="totalItems" @update:page="page = $event; fetchProposals()"
        @update:items-per-page="itemsPerPage = $event; fetchProposals()">
        <template #item.proposal_id="{ item }">
          <RouterLink :to="`/proposals/${item.id}`" class="text-primary font-weight-medium text-decoration-none">
            #PRP-{{ String(item.proposal_id).padStart(4, '0') }}
          </RouterLink>
        </template>

        <template #item.amount="{ item }">
          <strong>₱{{ (item.amount || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</strong>
        </template>

        <template #item.status="{ item }">
          <VChip :color="getStatusColor(item.status)" size="small" class="text-uppercase">
            {{ getStatusLabel(item.status) }}
          </VChip>
        </template>

        <template #item.actions="{ item }">
          <VBtn icon="tabler-eye" variant="text" size="small" color="info" :to="`/proposals/${item.id}`" />
          <VBtn icon="tabler-edit" variant="text" size="small" color="warning" :to="`/proposals/${item.id}/edit`"
            :disabled="!canManage('proposals')" />
          <VBtn icon="tabler-trash" variant="text" size="small" color="error" :disabled="!canManage('proposals')"
            @click="handleDelete(item.id)" />
        </template>
      </VDataTable>
    </VCard>

    <ConfirmDialog v-model:is-dialog-visible="isDeleteDialogVisible"
      confirmation-question="Are you sure you want to delete this proposal?" @confirm="confirmDelete" />
  </div>
</template>
