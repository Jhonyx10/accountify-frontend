<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'
import { useModulePermission } from '@/plugins/casl/index'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    title: 'Journal Entries',
  },
})

const { canManage } = useModulePermission()
interface JournalEntry {
  id: number
  journal_id: string
  date: string
  reference: string | null
  description: string | null
  amount: number
}

const journalEntries = ref<JournalEntry[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const isDeleteDialogVisible = ref(false)
const journalToDelete = ref<number | null>(null)

const isMessageDialogVisible = ref(false)
const messageTitle = ref('')
const messageContent = ref('')
const messageColor = ref('error')

const showErrorMessage = (message: string) => {
  messageTitle.value = 'Error'
  messageContent.value = message
  messageColor.value = 'error'
  isMessageDialogVisible.value = true
}

const headers = [
  { title: 'Journal ID', key: 'journal_id', sortable: true },
  { title: 'Date', key: 'date', sortable: true },
  { title: 'Reference', key: 'reference', sortable: true },
  { title: 'Description', key: 'description', sortable: true },
  { title: 'Amount', key: 'amount', sortable: true, align: 'end' },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch items
const fetchJournals = async () => {
  try {
    loading.value = true

    const response: any = await $api('/journal-entries', {
      params: {
        page: page.value,
        per_page: itemsPerPage.value,
        search: search.value,
      },
    })

    const data = response.data || response

    journalEntries.value = data
    totalItems.value = response.meta ? response.meta.total : data.length
  }
  catch (error) {
    console.error('Error fetching journal entries:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchJournals()
})

const handleSearch = () => {
  page.value = 1
  fetchJournals()
}

const handleDelete = (id: number) => {
  journalToDelete.value = id
  isDeleteDialogVisible.value = true
}

const confirmDelete = async (confirmed: boolean) => {
  if (confirmed && journalToDelete.value) {
    try {
      await $api(`/journal-entries/${journalToDelete.value}`, { method: 'DELETE' })
      fetchJournals()
    }
    catch (e: any) {
      showErrorMessage(e.response?.data?.message || 'Error deleting journal entry')
    }
  }
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Journal Entries
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Create and maintain manual double-entry accounting records.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        to="/journal-entries/create"
        :disabled="!canManage('journal entries')"
      >
        New Journal Entry
      </VBtn>
    </div>

    <!-- Filters -->
    <VCard class="mb-6">
      <VCardText>
        <VRow>
          <VCol
            cols="12"
            md="6"
          >
            <VTextField
              v-model="search"
              placeholder="Search by Journal ID, Reference or Description..."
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
        :headers="headers as any"
        :items="journalEntries"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchJournals()"
        @update:items-per-page="itemsPerPage = $event; fetchJournals()"
      >
        <template #item.journal_id="{ item }">
          <RouterLink
            :to="`/journal-entries/${item.id}`"
            class="text-primary font-weight-medium text-decoration-none"
          >
            {{ item.journal_id }}
          </RouterLink>
        </template>

        <template #item.reference="{ item }">
          <span
            class="text-truncate d-inline-block"
            style="max-width: 200px;"
          >
            {{ item.reference || '—' }}
          </span>
        </template>

        <template #item.description="{ item }">
          <span
            class="text-medium-emphasis text-truncate d-inline-block"
            style="max-width: 300px;"
          >
            {{ item.description || '—' }}
          </span>
        </template>

        <template #item.amount="{ item }">
          <strong>₱{{ item.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</strong>
        </template>

        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-eye"
            variant="text"
            size="small"
            color="info"
            :to="`/journal-entries/${item.id}`"
          />
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :to="`/journal-entries/${item.id}/edit`"
            :disabled="!canManage('journal entries')"
          />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            :disabled="!canManage('journal entries')"
            @click="handleDelete(item.id)"
          />
        </template>
      </VDataTable>
    </VCard>

    <ConfirmDialog
      v-model:is-dialog-visible="isDeleteDialogVisible"
      confirmation-question="Are you sure you want to delete this journal entry? This will reverse its effect on the ledger."
      @confirm="confirmDelete"
    />

    <MessageDialog
      v-model:is-dialog-visible="isMessageDialogVisible"
      :title="messageTitle"
      :message="messageContent"
      :color="messageColor"
      icon="tabler-alert-circle"
    />
  </div>
</template>
