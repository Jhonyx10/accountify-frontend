<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'
import { useModulePermission } from '@/plugins/casl/index'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    title: 'Write Checks',
    layout: 'default',
  },
})

const { canManage } = useModulePermission()
interface WriteCheck {
  id: number
  transaction_date: string
  check_date: string
  check_number: string
  payee: string | null
  amount: number
  bank_account: string
  status: string
  category: string
}

const writeChecks = ref<WriteCheck[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const isDeleteDialogVisible = ref(false)
const checkToDelete = ref<number | null>(null)

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showErrorMessage = (message: string) => {
  messageContent.value = message
  isMessageDialogVisible.value = true
}

const headers = [
  { title: 'Date', key: 'check_date', sortable: true },
  { title: 'Check #', key: 'check_number', sortable: true },
  { title: 'Payee', key: 'payee', sortable: true },
  { title: 'Category', key: 'category', sortable: true },
  { title: 'Amount', key: 'amount', sortable: true, align: 'end' },
  { title: 'Bank Account', key: 'bank_account', sortable: true },
  { title: 'Status', key: 'status', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

const fetchWriteChecks = async () => {
  try {
    loading.value = true

    const response = await $api('/write-checks', {
      params: {
        page: page.value,
        per_page: itemsPerPage.value,
        search: search.value || undefined,
      },
    })

    writeChecks.value = response.data || []
    totalItems.value = response.meta?.total ?? writeChecks.value.length
  }
  catch (error) {
    console.error('Error fetching write checks:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => fetchWriteChecks())

const handleSearch = () => {
  page.value = 1
  fetchWriteChecks()
}

const handleDelete = (id: number) => {
  checkToDelete.value = id
  isDeleteDialogVisible.value = true
}

const confirmDelete = async (confirmed: boolean) => {
  if (confirmed && checkToDelete.value) {
    try {
      await $api(`/write-checks/${checkToDelete.value}`, { method: 'DELETE' })
      await fetchWriteChecks()
    }
    catch (error) {
      console.error('Delete failed:', error)
      showErrorMessage('Failed to delete check record.')
    }
  }
}

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    Cleared: 'success',
    Printed: 'primary',
    Voided: 'error',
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
          Write Checks
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Issue paper checks and track disbursements directly from your bank accounts
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        to="/write-checks/create"
        :disabled="!canManage('write checks')"
      >
        Write Check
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
              placeholder="Search check number or payee..."
              prepend-inner-icon="tabler-search"
              clearable
              hide-details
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
        :headers="headers as any"
        :items="writeChecks"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchWriteChecks()"
        @update:items-per-page="itemsPerPage = $event; fetchWriteChecks()"
      >
        <template #item.check_number="{ item }">
          <RouterLink
            :to="`/write-checks/${item.id}`"
            class="text-primary font-weight-medium text-decoration-none"
          >
            {{ item.check_number }}
          </RouterLink>
        </template>

        <template #item.payee="{ item }">
          {{ item.payee || '—' }}
        </template>

        <template #item.amount="{ item }">
          <strong>₱{{ Number(item.amount).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</strong>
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
            :to="`/write-checks/${item.id}`"
          />
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :to="`/write-checks/${item.id}/edit`"
            :disabled="!canManage('write checks')"
          />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            :disabled="!canManage('write checks')"
            @click="handleDelete(item.id)"
          />
        </template>

        <template #no-data>
          <div class="text-center py-8 text-medium-emphasis">
            No write checks found. <RouterLink to="/write-checks/create">
              Write your first check.
            </RouterLink>
          </div>
        </template>
      </VDataTable>
    </VCard>

    <ConfirmDialog
      v-model:is-dialog-visible="isDeleteDialogVisible"
      confirmation-question="Are you sure you want to delete this check record?"
      @confirm="confirmDelete"
    />

    <MessageDialog
      v-model:is-dialog-visible="isMessageDialogVisible"
      title="Error"
      :message="messageContent"
      color="error"
      icon="tabler-alert-circle"
    />
  </div>
</template>
