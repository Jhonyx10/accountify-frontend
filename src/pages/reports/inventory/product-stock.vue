<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Product Stock',
    },
})

interface ProductStock {
    id: number
    name: string
    sku: string
    category: string
    quantity: number
    price: number
    status: string
}

const loading = ref(true)
const products = ref<ProductStock[]>([])
const search = ref('')

const headers = [
    { title: 'Product Name', key: 'name', sortable: true },
    { title: 'SKU', key: 'sku', sortable: true },
    { title: 'Category', key: 'category', sortable: true },
    { title: 'Quantity in Stock', key: 'quantity', align: 'end' as const },
    { title: 'Unit Price', key: 'price', align: 'end' as const },
    { title: 'Status', key: 'status', align: 'center' as const },
]

const fetchReport = () => {
    loading.value = true

    // MOCK DATA
    setTimeout(() => {
        let data: ProductStock[] = [
            { id: 1, name: 'Office Chair', sku: 'FURN-001', category: 'Furniture', quantity: 45, price: 150.00, status: 'In Stock' },
            { id: 2, name: 'Standing Desk', sku: 'FURN-002', category: 'Furniture', quantity: 12, price: 450.00, status: 'Low Stock' },
            { id: 3, name: 'Wireless Mouse', sku: 'IT-101', category: 'Electronics', quantity: 120, price: 25.00, status: 'In Stock' },
            { id: 4, name: 'Mechanical Keyboard', sku: 'IT-102', category: 'Electronics', quantity: 0, price: 85.00, status: 'Out of Stock' },
            { id: 5, name: 'Notepad', sku: 'SUP-050', category: 'Office Supplies', quantity: 500, price: 2.50, status: 'In Stock' },
        ]

        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(p =>
                p.name.toLowerCase().includes(q) ||
                p.sku.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q)
            )
        }

        products.value = data
        loading.value = false
    }, 600)
}

onMounted(() => {
    fetchReport()
})

const printReport = () => {
    window.print()
}

const getStatusColor = (status: string) => {
    if (status === 'In Stock') return 'success'
    if (status === 'Low Stock') return 'warning'
    return 'error'
}
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Product Stock Report
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Inventory levels and valuation of your products.
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-printer" @click="printReport" variant="tonal">
                Print
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow align="center">
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" label="Search Products (Name, SKU, Category)" variant="outlined"
                            hide-details prepend-inner-icon="tabler-search" clearable @click:clear="fetchReport"
                            @keyup.enter="fetchReport" />
                    </VCol>
                    <VCol cols="12" md="2">
                        <VBtn color="primary" block @click="fetchReport" height="40">
                            Search
                        </VBtn>
                    </VCol>
                </VRow>
            </VCardText>
        </VCard>

        <!-- Data Table -->
        <VCard>
            <VDataTable :headers="headers" :items="products" :loading="loading" hover>
                <template #item.name="{ item }">
                    <div class="d-flex align-center">
                        <VAvatar color="primary" variant="tonal" rounded size="32" class="mr-3">
                            <span class="text-caption font-weight-bold">{{ item.name.substring(0, 2).toUpperCase()
                                }}</span>
                        </VAvatar>
                        <span class="font-weight-medium">{{ item.name }}</span>
                    </div>
                </template>
                <template #item.price="{ item }">
                    ${{ item.price.toFixed(2) }}
                </template>
                <template #item.quantity="{ item }">
                    <span
                        :class="{ 'text-error font-weight-bold': item.quantity === 0, 'text-warning font-weight-bold': item.quantity > 0 && item.quantity <= 15 }">
                        {{ item.quantity }}
                    </span>
                </template>
                <template #item.status="{ item }">
                    <VChip :color="getStatusColor(item.status)" size="small">
                        {{ item.status }}
                    </VChip>
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
