<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { $api } from '@/utils/api'
import { useModulePermission } from '@/plugins/casl/index'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'

definePage({
  meta: {
    title: 'Transfers',
  },
})

const { canManage } = useModulePermission()
interface BankAccountInfo {
  id: number
  bank_name: string
  holder_name: string
  account_number: string
}

interface Transfer {
  id: number
  date: string
  reference: string
  from_account: number
  to_account: number
  from_account_name: string
  to_account_name: string
  from_bank_account: BankAccountInfo | null
  to_bank_account: BankAccountInfo | null
  amount: number
  status: string
  description: string
}

const transfers = ref<Transfer[]>([])
const loading = ref(true)
const deleting = ref<number | null>(null)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(15)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)
const snackbar = ref({ show: false, text: '', color: 'success' })
const isDeleteDialogVisible = ref(false)
const transferToDelete = ref<number | null>(null)

const statusOptions = ['All', 'Completed', 'Pending', 'Failed']

const headers = [
  { title: 'Date', key: 'date', sortable: true },
  { title: 'Reference', key: 'reference', sortable: true },
  { title: 'From Account', key: 'from_account_name', sortable: false },
  { title: 'To Account', key: 'to_account_name', sortable: false },
  { title: 'Amount', key: 'amount', sortable: true, align: 'end' as const },
  { title: 'Status', key: 'status', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

const fetchTransfers = async () => {
  try {
    loading.value = true

    const params: Record<string, any> = {
      page: page.value,
      per_page: itemsPerPage.value,
    }

    if (search.value)
      params.search = search.value
    if (selectedStatus.value && selectedStatus.value !== 'All')
      params.status = selectedStatus.value

    const res: any = await $api('/transfers', { params })

    transfers.value = res.data ?? []
    totalItems.value = res.meta?.total ?? transfers.value.length
  }
  catch (error) {
    console.error('Error fetching transfers:', error)
    showSnackbar('Failed to load transfers', 'error')
  }
  finally {
    loading.value = false
  }
}

onMounted(fetchTransfers)

watch([selectedStatus], () => {
  page.value = 1
  fetchTransfers()
})

const handleSearch = () => {
  page.value = 1
  fetchTransfers()
}

const triggerDelete = (id: number) => {
  transferToDelete.value = id
  isDeleteDialogVisible.value = true
}

const handleDelete = async (confirmed: boolean) => {
  if (confirmed && transferToDelete.value) {
    try {
      deleting.value = transferToDelete.value
      await $api(`/transfers/${transferToDelete.value}`, { method: 'DELETE' })
      showSnackbar('Transfer deleted successfully', 'success')
      fetchTransfers()
    }
    catch (error) {
      showSnackbar('Failed to delete transfer', 'error')
    }
    finally {
      deleting.value = null
      transferToDelete.value = null
    }
  }
}

const showSnackbar = (text: string, color = 'success') => {
  snackbar.value = { show: true, text, color }
}

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    Completed: 'success',
    Pending: 'warning',
    Failed: 'error',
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
          Transfers
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Log and monitor internal funds movement between bank accounts
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-arrows-left-right"
        to="/transfers/create"
        :disabled="!canManage('transfers')"
      >
        New Transfer
      </VBtn>
    </div>

    <!-- Filters -->
    <VCard class="mb-6">
      <VCardText>
        <VRow>
          <VCol
            cols="12"
            md="5"
          >
            <VTextField
              v-model="search"
              placeholder="Search by reference or description..."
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
              label="Status"
              placeholder="All Statuses"
              clearable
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
      <VDataTableServer
        :headers="headers"
        :items="transfers"
        :items-length="totalItems"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        @update:page="page = $event; fetchTransfers()"
        @update:items-per-page="itemsPerPage = $event; page = 1; fetchTransfers()"
      >
        <template #item.reference="{ item }">
          <RouterLink
            :to="`/transfers/${item.id}`"
            class="text-primary font-weight-medium text-decoration-none"
          >
            {{ item.reference || `TRF-${item.id}` }}
          </RouterLink>
        </template>

        <template #item.from_account_name="{ item }">
          {{ item.from_account_name || `Account #${item.from_account}` }}
        </template>

        <template #item.to_account_name="{ item }">
          {{ item.to_account_name || `Account #${item.to_account}` }}
        </template>

        <template #item.amount="{ item }">
          <strong>₱{{ item.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</strong>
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
            :to="`/transfers/${item.id}`"
          />
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :to="`/transfers/${item.id}/edit`"
            :disabled="!canManage('transfers')"
          />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            :disabled="!canManage('transfers')"
            @click="triggerDelete(item.id)"
          />
        </template>

        <template #no-data>
          <div class="text-center py-8 text-medium-emphasis">
            <VIcon
              icon="tabler-arrows-left-right"
              size="48"
              class="mb-3 opacity-30"
            />
            <p>No transfers found. Click <strong>New Transfer</strong> to get started.</p>
          </div>
        </template>
      </VDataTableServer>
    </VCard>

    <!-- Snackbar -->
    <VSnackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      location="top right"
      timeout="3000"
    >
      {{ snackbar.text }}
    </VSnackbar>

    <ConfirmDialog
      v-model:is-dialog-visible="isDeleteDialogVisible"
      confirmation-question="Are you sure you want to delete this transfer?"
      @confirm="handleDelete"
    />
  </div>
</template>
