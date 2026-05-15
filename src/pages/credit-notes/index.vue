<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useApi } from '@/composables/useApi'

definePage({
  meta: {
    title: 'Credit Notes',
  },
})

interface CreditNote {
  id: number
  date: string
  reference: string
  customer_data?: { name: string }
  amount: number
  status: string
  description: string
}

const creditNotes = ref<CreditNote[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)

const statusOptions = ['All', 'Draft', 'Sent', 'Applied']

// Table headers
const headers = [
  { title: 'Date', key: 'date', sortable: true },
  { title: 'Number', key: 'reference', sortable: true },
  { title: 'Customer', key: 'customer', sortable: true },
  { title: 'Amount', key: 'amount', sortable: true, align: 'end' },
  { title: 'Status', key: 'status', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch data
const fetchCreditNotes = async () => {
  try {
    loading.value = true

    const queryParams = new URLSearchParams({
      page: page.value.toString(),
      per_page: itemsPerPage.value.toString(),
      search: search.value,
    })

    if (selectedStatus.value && selectedStatus.value !== 'All') {
      queryParams.append('status', selectedStatus.value)
    }

    const { data, error } = await useApi(`/credit-notes?${queryParams.toString()}`).json()

    if (error.value) {
      console.error('Error fetching credit notes:', error.value)
      return
    }

    if (data.value) {
      creditNotes.value = data.value.data
      totalItems.value = data.value.meta?.total || data.value.data.length
    }
  }
  catch (error) {
    console.error('Error fetching credit notes:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCreditNotes()
})

const handleSearch = () => {
  page.value = 1
  fetchCreditNotes()
}

const handleDelete = async (id: number) => {
  if (confirm('Are you sure you want to delete this credit note?')) {
    try {
      const { error } = await useApi(`/credit-notes/${id}`, { method: 'DELETE' }).json()
      if (!error.value) {
        fetchCreditNotes()
      }
    } catch (err) {
      console.error('Error deleting credit note:', err)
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
          Credit Notes
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage credits issued to customers against their invoices
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        to="/credit-notes/create"
      >
        Create Credit Note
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
              placeholder="Search reference or customer..."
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
        :headers="headers as any"
        :items="creditNotes"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchCreditNotes()"
        @update:items-per-page="itemsPerPage = $event; fetchCreditNotes()"
      >
        <template #item.reference="{ item }">
          <RouterLink
            :to="`/credit-notes/${item.id}`"
            class="text-primary font-weight-medium text-decoration-none"
          >
            {{ item.reference }}
          </RouterLink>
        </template>

        <template #item.customer="{ item }">
          {{ item.customer_data?.name || 'N/A' }}
        </template>

        <template #item.amount="{ item }">
          <strong class="text-error">₱{{ Number(item.amount).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</strong>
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
            :to="`/credit-notes/${item.id}`"
          />
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :to="`/credit-notes/${item.id}/edit`"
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
