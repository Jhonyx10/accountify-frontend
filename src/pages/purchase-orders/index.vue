<script setup lang="ts">
import { onMounted, ref } from 'vue'

import { $api } from '@/utils/api'

definePage({
  meta: {
    title: 'Purchase Orders',
  },
})

interface PurchaseOrder {
  id: number
  po_number: string
  vendor: string
  po_date: string
  delivery_date: string
  amount: number
  status: string
}

const purchaseOrders = ref<PurchaseOrder[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)

const statusOptions = ['All', 'Draft', 'Sent', 'Billed', 'Canceled']

// Table headers
const headers = [
  { title: 'PO Number', key: 'po_number', sortable: true },
  { title: 'Vendor', key: 'vendor', sortable: true },
  { title: 'Order Date', key: 'po_date', sortable: true },
  { title: 'Delivery Date', key: 'delivery_date', sortable: true },
  { title: 'Status', key: 'status', sortable: true },
  { title: 'Total Amount', key: 'amount', sortable: true, align: 'end' },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch purchase orders
const fetchPOs = async () => {
  try {
    loading.value = true

    const response = await $api('/purchase-orders', {
      params: {
        page: page.value,
        per_page: itemsPerPage.value,
        search: search.value || undefined,
        status: selectedStatus.value && selectedStatus.value !== 'All' ? selectedStatus.value : undefined,
      },
    })

    purchaseOrders.value = response.data || []
    totalItems.value = response.meta?.total || response.data?.length || 0
  }
  catch (error) {
    console.error('Error fetching POs:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchPOs()
})

const handleSearch = () => {
  page.value = 1
  fetchPOs()
}

const handleDelete = async (id: number) => {
  if (confirm('Are you sure you want to delete this purchase order?')) {
    try {
      await $api(`/purchase-orders/${id}`, { method: 'DELETE' })
      fetchPOs()
    }
    catch (error) {
      console.error('Error deleting PO:', error)
    }
  }
}

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    Billed: 'success',
    Sent: 'info',
    Draft: 'secondary',
    Canceled: 'error',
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
          Purchase Orders
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Create purchase orders and send them to vendors before billing
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        to="/purchase-orders/create"
      >
        Create Purchase Order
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
              placeholder="Search PO number or vendor..."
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
        :items="purchaseOrders"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchPOs()"
        @update:items-per-page="itemsPerPage = $event; fetchPOs()"
      >
        <template #item.po_number="{ item }">
          <RouterLink
            :to="`/purchase-orders/${item.id}`"
            class="text-primary font-weight-medium text-decoration-none"
          >
            {{ item.po_number }}
          </RouterLink>
        </template>

        <template #item.amount="{ item }">
          <strong>₱{{ (item.amount || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</strong>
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
            :to="`/purchase-orders/${item.id}`"
          />
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :to="`/purchase-orders/${item.id}/edit`"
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
