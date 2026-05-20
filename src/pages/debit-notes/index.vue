<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'
import { useSnackbar } from '@/composables/useSnackbar'

const { showSnackbar } = useSnackbar()

import { useModulePermission } from '@/plugins/casl/index'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    title: 'Debit Notes',
  },
})

const { canManage } = useModulePermission()
interface DebitNote {
  id: number
  date: string
  reference: string
  vendor_name: string
  amount: number
  status: string
  description: string
}

const debitNotes = ref<DebitNote[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const isDeleteDialogVisible = ref(false)
const debitNoteToDelete = ref<number | null>(null)

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showMessage = (message: string) => {
  messageContent.value = message
  isMessageDialogVisible.value = true
}

const headers = [
  { title: 'Date', key: 'date', sortable: true },
  { title: 'Reference', key: 'reference', sortable: true },
  { title: 'Vendor', key: 'vendor_name', sortable: true },
  { title: 'Amount', key: 'amount', sortable: true, align: 'end' },
  { title: 'Status', key: 'status', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

const fetchDebitNotes = async () => {
  try {
    loading.value = true

    const response = await $api('/debit-notes', {
      params: {
        page: page.value,
        per_page: itemsPerPage.value,
        search: search.value || undefined,
      },
    })

    debitNotes.value = response.data || []
    totalItems.value = response.meta?.total ?? debitNotes.value.length
  }
  catch (error) {
    console.error('Error fetching debit notes:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => fetchDebitNotes())

const handleSearch = () => {
  page.value = 1
  fetchDebitNotes()
}

const handleDelete = (id: number) => {
  debitNoteToDelete.value = id
  isDeleteDialogVisible.value = true
}

const confirmDelete = async (confirmed: boolean) => {
  if (confirmed && debitNoteToDelete.value) {
    try {
      await $api(`/debit-notes/${debitNoteToDelete.value}`, { method: 'DELETE' })
      showSnackbar('Debit note deleted successfully!')
      await fetchDebitNotes()
    }
    catch (error) {
      console.error('Delete failed:', error)
      showMessage('Failed to delete debit note.')
    }
  }
}

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    Applied: 'success',
    Sent: 'primary',
    Draft: 'warning',
  }

  return map[status] || 'secondary'
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Debit Notes
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage notes issued to vendors to reduce payable obligations
        </p>
      </div>
      <VBtn color="primary" prepend-icon="tabler-plus" to="/debit-notes/create" :disabled="!canManage('debit notes')">
        Create Debit Note
      </VBtn>
    </div>

    <!-- Filters -->
    <VCard class="mb-6">
      <VCardText>
        <VRow>
          <VCol cols="12" md="4">
            <VTextField v-model="search" placeholder="Search description..." prepend-inner-icon="tabler-search"
              clearable @keyup.enter="handleSearch" @click:clear="handleSearch" />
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
      <VDataTable :headers="headers as any" :items="debitNotes" :loading="loading" :items-per-page="itemsPerPage"
        :page="page" :items-length="totalItems" @update:page="page = $event; fetchDebitNotes()"
        @update:items-per-page="itemsPerPage = $event; fetchDebitNotes()">
        <template #item.reference="{ item }">
          <RouterLink :to="`/debit-notes/${item.id}`" class="text-primary font-weight-medium text-decoration-none">
            {{ item.reference }}
          </RouterLink>
        </template>

        <template #item.amount="{ item }">
          <strong>₱{{ item.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</strong>
        </template>

        <template #item.status="{ item }">
          <VChip :color="getStatusColor(item.status)" size="small" class="text-uppercase">
            {{ item.status }}
          </VChip>
        </template>

        <template #item.actions="{ item }">
          <VBtn icon="tabler-eye" variant="text" size="small" color="info" :to="`/debit-notes/${item.id}`" />
          <VBtn icon="tabler-edit" variant="text" size="small" color="warning" :to="`/debit-notes/${item.id}/edit`"
            :disabled="!canManage('debit notes')" />
          <VBtn icon="tabler-trash" variant="text" size="small" color="error" :disabled="!canManage('debit notes')"
            @click="handleDelete(item.id)" />
        </template>
      </VDataTable>
    </VCard>

    <ConfirmDialog v-model:is-dialog-visible="isDeleteDialogVisible"
      confirmation-question="Are you sure you want to delete this debit note?" @confirm="confirmDelete" />

    <MessageDialog v-model:is-dialog-visible="isMessageDialogVisible" :message="messageContent" />
  </div>
</template>
