<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useApi } from '@/composables/useApi'
import { useModulePermission } from '@/plugins/casl/index'

definePage({
  meta: {
    title: 'Product Stock',
  },
})

const { canManage } = useModulePermission()
interface StockItem {
  product_id: number
  product_name: string
  product_sku: string
  current_stock: number
  sale_price: number
  purchase_price: number
}

const stockItems = ref<StockItem[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(15)

// Table headers
const headers = [
  { title: 'Product', key: 'product_name', sortable: true },
  { title: 'SKU', key: 'product_sku', sortable: true },
  { title: 'Current Quantity', key: 'current_stock', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch stock summary
const fetchStock = async () => {
  try {
    loading.value = true

    const { data } = await useApi('/product-stock/summary').get().json()

    if (data.value && data.value.data)
      stockItems.value = data.value.data
  }
  catch (err) {
    console.error('Error fetching stock summary:', err)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchStock()
})

const filteredItems = computed(() => {
  if (!search.value)
    return stockItems.value
  const lowerSearch = search.value.toLowerCase()

  return stockItems.value.filter(item =>
    item.product_name.toLowerCase().includes(lowerSearch)
    || (item.product_sku && item.product_sku.toLowerCase().includes(lowerSearch)),
  )
})

const getStockColor = (quantity: number) => {
  if (quantity <= 0)
    return 'error'
  if (quantity <= 10)
    return 'warning'

  return 'success'
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Product Stock Tracking
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Monitor and manage real-time inventory levels derived from your invoices and bills.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        to="/product-stock/add"
        :disabled="!canManage('product stocks')"
      >
        Add Manual Stock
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
              placeholder="Search by product or SKU..."
              prepend-inner-icon="tabler-search"
              clearable
              hide-details
              density="compact"
            />
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Data Table -->
    <VCard>
      <VDataTable
        v-model:page="page"
        :headers="headers"
        :items="filteredItems"
        :loading="loading"
        :items-per-page="itemsPerPage"
        hover
      >
        <template #item.product_name="{ item }">
          <RouterLink
            :to="`/products/${item.product_id}/edit`"
            class="text-primary font-weight-medium text-decoration-none"
          >
            {{ item.product_name }}
          </RouterLink>
        </template>

        <template #item.current_stock="{ item }">
          <VChip
            :color="getStockColor(item.current_stock)"
            size="small"
            class="font-weight-bold"
          >
            {{ item.current_stock }}
          </VChip>
        </template>

        <template #item.actions="{ item }">
          <IconBtn
            :disabled="!canManage('product stocks')"
            :to="{ path: '/product-stock/add', query: { product_id: item.product_id } }"
            title="Adjust Stock for this item"
          >
            <VIcon icon="tabler-plus" />
          </IconBtn>
        </template>
      </VDataTable>
    </VCard>
  </div>
</template>
