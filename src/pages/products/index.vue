<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useApi } from '@/composables/useApi'
import { useSnackbar } from '@/composables/useSnackbar'
import { useModulePermission } from '@/plugins/casl/index'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'

definePage({
  meta: {
    title: 'Products & Services',
  },
})

const { canManage } = useModulePermission()
const { showSnackbar } = useSnackbar()
interface Product {
  id: number
  name: string
  sku: string
  type: string
  sale_price: number | string
  purchase_price: number | string | null
  tax_id: number | null
  category: { name: string } | null
  unit: { name: string } | null
}

const products = ref<Product[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedType = ref<string | null>(null)
const isDeleteDialogVisible = ref(false)
const productToDelete = ref<number | null>(null)

const typeOptions = ['All', 'Product', 'Service']

// Table headers
const headers = [
  { title: 'Item', key: 'name', sortable: true },
  { title: 'SKU', key: 'sku', sortable: true },
  { title: 'Type', key: 'type', sortable: true },
  { title: 'Sale Price', key: 'sale_price', sortable: true },
  { title: 'Purchase Price', key: 'purchase_price', sortable: true },
  { title: 'Category', key: 'category.name', sortable: false },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch products
const fetchProducts = async () => {
  try {
    loading.value = true

    const params = new URLSearchParams({
      page: page.value.toString(),
      per_page: itemsPerPage.value.toString(),
    })

    if (search.value)
      params.append('search', search.value)

    if (selectedType.value && selectedType.value !== 'All')
      params.append('type', selectedType.value.toLowerCase())

    const { data, error } = await useApi(`/products?${params.toString()}`).get().json()

    if (error.value)
      throw new Error('Failed to fetch products')

    if (data.value && data.value.data) {
      products.value = data.value.data
      totalItems.value = data.value.meta.total
    }
  }
  catch (error) {
    console.error('Error fetching products:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchProducts()
})

const handleSearch = () => {
  page.value = 1
  fetchProducts()
}

const handleDelete = (id: number) => {
  productToDelete.value = id
  isDeleteDialogVisible.value = true
}

const confirmDelete = async (confirmed: boolean) => {
  if (confirmed && productToDelete.value) {
    try {
      const { error } = await useApi(`/products/${productToDelete.value}`).delete().json()
      if (error.value)
        throw new Error('Failed to delete item')

      showSnackbar('Item deleted successfully')
      fetchProducts()
    }
    catch (err) {
      console.error('Delete item error:', err)
    }
  }
}

const getTypeColor = (type: string) => {
  return type.toLowerCase() === 'product' ? 'primary' : 'info'
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Products & Services
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage your catalogue and pricing
        </p>
      </div>
      <div class="d-flex gap-4">
        <VBtn color="secondary" variant="tonal" prepend-icon="tabler-file-import">
          Import
        </VBtn>
        <VBtn color="primary" prepend-icon="tabler-plus" to="/products/create" :disabled="!canManage('products')">
          Add Item
        </VBtn>
      </div>
    </div>

    <!-- Filters -->
    <VCard class="mb-6">
      <VCardText>
        <VRow>
          <VCol cols="12" md="4">
            <VTextField v-model="search" placeholder="Search items by name or SKU..." prepend-inner-icon="tabler-search"
              clearable @keyup.enter="handleSearch" @click:clear="handleSearch" />
          </VCol>
          <VCol cols="12" md="3">
            <VSelect v-model="selectedType" :items="typeOptions" label="Type" placeholder="All Types" clearable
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
      <VDataTable :headers="headers" :items="products" :loading="loading" :items-per-page="itemsPerPage" :page="page"
        :items-length="totalItems" @update:page="page = $event; fetchProducts()"
        @update:items-per-page="itemsPerPage = $event; fetchProducts()">
        <template #item.name="{ item }">
          <RouterLink :to="`/products/${item.id}`" class="text-primary font-weight-medium text-decoration-none">
            {{ item.name }}
          </RouterLink>
        </template>

        <template #item.type="{ item }">
          <VChip :color="getTypeColor(item.type)" size="small" variant="tonal" class="text-capitalize">
            {{ item.type }}
          </VChip>
        </template>

        <template #item.category="{ item }">
          <span>{{ item.category && item.category.name ? item.category.name : '-' }}</span>
        </template>

        <template #item.sale_price="{ item }">
          ₱{{ Number(item.sale_price).toFixed(2) }}
        </template>

        <template #item.purchase_price="{ item }">
          <span v-if="item.purchase_price !== null && Number(item.purchase_price) > 0">₱{{
            Number(item.purchase_price).toFixed(2) }}</span>
          <span v-else class="text-medium-emphasis">-</span>
        </template>

        <template #item.actions="{ item }">
          <VBtn icon="tabler-eye" variant="text" size="small" color="info" :to="`/products/${item.id}`" />
          <VBtn icon="tabler-edit" variant="text" size="small" color="warning" :to="`/products/${item.id}/edit`"
            :disabled="!canManage('products')" />
          <VBtn icon="tabler-trash" variant="text" size="small" color="error" :disabled="!canManage('products')"
            @click="handleDelete(item.id)" />
        </template>
      </VDataTable>
    </VCard>

    <ConfirmDialog v-model:is-dialog-visible="isDeleteDialogVisible"
      confirmation-question="Are you sure you want to delete this item?" @confirm="confirmDelete" />
  </div>
</template>
