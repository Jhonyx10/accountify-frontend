<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Products & Services',
    },
})

interface Product {
    id: number
    name: string
    sku: string
    type: string // 'Product' or 'Service'
    sale_price: number
    purchase_price: number | null
    tax_rate: number
    category: string
    unit: string
}

const products = ref<Product[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedType = ref<string | null>(null)

const typeOptions = ['All', 'Product', 'Service']

// Table headers
const headers = [
    { title: 'Item', key: 'name', sortable: true },
    { title: 'SKU', key: 'sku', sortable: true },
    { title: 'Type', key: 'type', sortable: true },
    { title: 'Sale Price', key: 'sale_price', sortable: true },
    { title: 'Purchase Price', key: 'purchase_price', sortable: true },
    { title: 'Category', key: 'category', sortable: true },
    { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch products
const fetchProducts = async () => {
    try {
        loading.value = true
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        let data = [
            {
                id: 1,
                name: 'Server Hosting (Year)',
                sku: 'SRV-HST-01',
                type: 'Service',
                sale_price: 1200.00,
                purchase_price: null,
                tax_rate: 5,
                category: 'Hosting',
                unit: 'Year',
            },
            {
                id: 2,
                name: 'Web Development (Hour)',
                sku: 'DEV-HR-01',
                type: 'Service',
                sale_price: 100.00,
                purchase_price: null,
                tax_rate: 0,
                category: 'Development',
                unit: 'Hour',
            },
            {
                id: 3,
                name: 'Office Chair',
                sku: 'FURN-CHR-01',
                type: 'Product',
                sale_price: 250.00,
                purchase_price: 120.00,
                tax_rate: 10,
                category: 'Furniture',
                unit: 'Piece',
            },
            {
                id: 4,
                name: 'Laptop PRO 15"',
                sku: 'HW-LAP-15',
                type: 'Product',
                sale_price: 1500.00,
                purchase_price: 900.00,
                tax_rate: 15,
                category: 'Hardware',
                unit: 'Piece',
            }
        ]

        if (selectedType.value && selectedType.value !== 'All') {
            data = data.filter(p => p.type === selectedType.value)
        }

        products.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching products:', error)
    } finally {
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
    if (confirm('Are you sure you want to delete this item?')) {
        // TODO: Implement delete API call
        console.log('Delete item:', id)
    }
}

const getTypeColor = (type: string) => {
    return type === 'Product' ? 'primary' : 'info'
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
                <VBtn color="primary" prepend-icon="tabler-plus" to="/products/create">
                    Add Item
                </VBtn>
            </div>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" placeholder="Search items by name or SKU..."
                            prepend-inner-icon="tabler-search" clearable @keyup.enter="handleSearch"
                            @click:clear="handleSearch" />
                    </VCol>
                    <VCol cols="12" md="3">
                        <VSelect v-model="selectedType" :items="typeOptions" label="Type" placeholder="All Types"
                            clearable @update:model-value="handleSearch" />
                    </VCol>
                    <VCol cols="12" md="2">
                        <VBtn color="primary" block @click="handleSearch" class="mt-1">
                            Search
                        </VBtn>
                    </VCol>
                </VRow>
            </VCardText>
        </VCard>

        <!-- Data Table -->
        <VCard>
            <VDataTable :headers="headers" :items="products" :loading="loading" :items-per-page="itemsPerPage"
                :page="page" :items-length="totalItems" @update:page="page = $event; fetchProducts()"
                @update:items-per-page="itemsPerPage = $event; fetchProducts()">
                <template #item.name="{ item }">
                    <RouterLink :to="`/products/${item.id}`"
                        class="text-primary font-weight-medium text-decoration-none">
                        {{ item.name }}
                    </RouterLink>
                </template>

                <template #item.type="{ item }">
                    <VChip :color="getTypeColor(item.type)" size="small" variant="tonal">
                        {{ item.type }}
                    </VChip>
                </template>

                <template #item.sale_price="{ item }">
                    ₱{{ item.sale_price.toFixed(2) }}
                </template>

                <template #item.purchase_price="{ item }">
                    <span v-if="item.purchase_price !== null">₱{{ item.purchase_price.toFixed(2) }}</span>
                    <span v-else class="text-medium-emphasis">-</span>
                </template>

                <template #item.actions="{ item }">
                    <VBtn icon="tabler-eye" variant="text" size="small" color="info" :to="`/products/${item.id}`" />
                    <VBtn icon="tabler-edit" variant="text" size="small" color="warning"
                        :to="`/products/${item.id}/edit`" />
                    <VBtn icon="tabler-trash" variant="text" size="small" color="error"
                        @click="handleDelete(item.id)" />
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
