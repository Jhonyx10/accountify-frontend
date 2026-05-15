<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'

definePage({
  meta: {
    title: 'Bills',
  },
})

interface Bill {
  id: number
  bill_id: string
  vender?: { id: number; name: string }
  bill_date: string
  due_date: string
  amount: number
  status: number
}

const bills = ref<Bill[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)

const statusOptions = ['All', 'Draft', 'Open', 'Partially Paid', 'Paid', 'Overdue', 'Cancelled']

// Table headers
const headers = [
  { title: 'Bill Number', key: 'bill_id', sortable: true },
  { title: 'Vendor', key: 'vender.name', sortable: true },
  { title: 'Billed Date', key: 'bill_date', sortable: true },
  { title: 'Due Date', key: 'due_date', sortable: true },
  { title: 'Status', key: 'status', sortable: true },
  { title: 'Amount', key: 'amount', sortable: true, align: 'end' },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch bills
const fetchBills = async () => {
  try {
    loading.value = true

    const response = await $api('/bills', {
      params: {
        page: page.value,
        per_page: itemsPerPage.value,
        search: search.value,
        // Optional status filter mapping
        status: selectedStatus.value && selectedStatus.value !== 'All'
          ? statusOptions.indexOf(selectedStatus.value as string) - 1
          : undefined, // Status mapping assuming Draft=0, Open=1 etc, but we'll re-map it below properly
      },
    })
    bills.value = response.data
    totalItems.value = response.meta.total
  }
  catch (error) {
    console.error('Error fetching bills:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchBills()
})

const handleSearch = () => {
  page.value = 1
  fetchBills()
}

const handleDelete = async (id: number) => {
  if (confirm('Are you sure you want to delete this bill?')) {
    try {
      await $api(`/bills/${id}`, { method: 'DELETE' })
      fetchBills()
    }
    catch (error) {
      console.error('Error deleting bill:', error)
    }
  }
}

const getStatusColor = (statusValue: number) => {
  const map: Record<number, string> = {
    0: 'secondary', // Draft
    1: 'info', // Open (Sent?)
    2: 'primary', // Partially Paid
    3: 'success', // Paid
    4: 'error', // Overdue
    5: 'warning', // Cancelled
  }
  return map[statusValue] || 'secondary'
}

const getStatusLabel = (statusValue: number) => {
  const map: Record<number, string> = {
    0: 'Draft',
    1: 'Open',
    2: 'Partially Paid',
    3: 'Paid',
    4: 'Overdue',
    5: 'Cancelled',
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
          Bills
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Track outstanding payables, vendor invoices, and expenses
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        to="/bills/create"
      >
        Create Bill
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
              placeholder="Search bill number or vendor..."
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
        :items="bills"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchBills()"
        @update:items-per-page="itemsPerPage = $event; fetchBills()"
      >
        <template #item.bill_id="{ item }">
          <RouterLink
            :to="`/bills/${item.id}`"
            class="text-primary font-weight-medium text-decoration-none"
          >
            BILL-{{ String(item.bill_id).padStart(4, '0') }}
          </RouterLink>
        </template>

        <template #item.amount="{ item }">
          <strong>₱{{ item.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</strong>
        </template>

        <template #item.due_date="{ item }">
          <span :class="{ 'text-error font-weight-bold': getStatusLabel(item.status) === 'Overdue' }">
            {{ item.due_date }}
          </span>
        </template>

        <template #item.status="{ item }">
          <VChip
            :color="getStatusColor(item.status)"
            size="small"
            class="text-uppercase"
          >
            {{ getStatusLabel(item.status) }}
          </VChip>
        </template>

        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-eye"
            variant="text"
            size="small"
            color="info"
            :to="`/bills/${item.id}`"
          />
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :to="`/bills/${item.id}/edit`"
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
