<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Product Stock',
    },
})

interface StockItem {
    id: number
    product_name: string
    sku: string
    quantity: number
    last_updated: string
}

const stockItems = ref<StockItem[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)

// Table headers
const headers = [
    { title: 'Product', key: 'product_name', sortable: true },
    { title: 'SKU', key: 'sku', sortable: true },
    { title: 'Current Quantity', key: 'quantity', sortable: true },
    { title: 'Last Updated', key: 'last_updated', sortable: true },
    { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch stock
const fetchStock = async () => {
    try {
        loading.value = true
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        const data = [
            {
                id: 1, // Represents the product ID
                product_name: 'Office Chair',
                sku: 'FURN-CHR-01',
                quantity: 45,
                last_updated: '2024-03-10',
            },
            {
                id: 2,
                product_name: 'Laptop PRO 15"',
                sku: 'HW-LAP-15',
                quantity: 8,
                last_updated: '2024-03-12',
            },
            {
                id: 3,
                product_name: 'Wireless Mouse',
                sku: 'HW-MOU-01',
                quantity: 120,
                last_updated: '2024-03-05',
            },
            {
                id: 4,
                product_name: 'Standing Desk',
                sku: 'FURN-DSK-02',
                quantity: 0,
                last_updated: '2024-02-28',
            }
        ]

        stockItems.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching stock:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchStock()
})

const handleSearch = () => {
    page.value = 1
    fetchStock()
}

// Visual indicator for low/out of stock
const getStockColor = (quantity: number) => {
    if (quantity <= 0) return 'error'
    if (quantity <= 10) return 'warning'
    return 'success'
}
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Product Stock
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Monitor and manage inventory levels
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-plus" to="/product-stock/add">
                Add Stock
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" placeholder="Search by product or SKU..."
                            prepend-inner-icon="tabler-search" clearable @keyup.enter="handleSearch"
                            @click:clear="handleSearch" />
                    </VCol>
                    <VCol cols="12" md="2">
                        <VBtn color="primary" block @click="handleSearch">
                            Search
                        </VBtn>
                    </VCol>
                </VRow>
            </VCardText>
        </VCard>

        <!-- Data Table -->
        <VCard>
            <VDataTable :headers="headers" :items="stockItems" :loading="loading" :items-per-page="itemsPerPage"
                :page="page" :items-length="totalItems" @update:page="page = $event; fetchStock()"
                @update:items-per-page="itemsPerPage = $event; fetchStock()">
                <template #item.product_name="{ item }">
                    <RouterLink :to="`/products/${item.id}`"
                        class="text-primary font-weight-medium text-decoration-none">
                        {{ item.product_name }}
                    </RouterLink>
                </template>

                <template #item.quantity="{ item }">
                    <VChip :color="getStockColor(item.quantity)" size="small" class="font-weight-bold">
                        {{ item.quantity }}
                    </VChip>
                </template>

                <template #item.actions="{ item }">
                    <VBtn icon="tabler-plus" variant="text" size="small" color="primary"
                        :to="{ path: '/product-stock/add', query: { product_id: item.id } }"
                        title="Add Stock for this item" />
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
