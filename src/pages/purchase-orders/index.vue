<script setup lang="ts">
import { ref, onMounted } from 'vue'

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
        // TODO: Replace with actual API call to /api/purchase-orders
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        let data = [
            {
                id: 1,
                po_number: 'PO-0001',
                vendor: 'Acme Cloud Hosting',
                po_date: '2024-03-01',
                delivery_date: '2024-03-31',
                amount: 3450.00,
                status: 'Sent',
            },
            {
                id: 2,
                po_number: 'PO-0002',
                vendor: 'LexCorp Logistics',
                po_date: '2024-02-15',
                delivery_date: '2024-03-15',
                amount: 8200.50,
                status: 'Draft',
            },
            {
                id: 3,
                po_number: 'PO-0003',
                vendor: 'Central City Supplies',
                po_date: '2024-03-20',
                delivery_date: '2024-04-20',
                amount: 540.00,
                status: 'Billed',
            }
        ]

        if (selectedStatus.value && selectedStatus.value !== 'All') {
            data = data.filter(b => b.status === selectedStatus.value)
        }

        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(b =>
                b.po_number.toLowerCase().includes(q) ||
                b.vendor.toLowerCase().includes(q)
            )
        }

        purchaseOrders.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching POs:', error)
    } finally {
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

const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this purchase order?')) {
        // TODO: Implement delete API call
        console.log('Delete PO:', id)
    }
}

const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
        'Billed': 'success',
        'Sent': 'info',
        'Draft': 'secondary',
        'Canceled': 'error'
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
            <VBtn color="primary" prepend-icon="tabler-plus" to="/purchase-orders/create">
                Create Purchase Order
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" placeholder="Search PO number or vendor..."
                            prepend-inner-icon="tabler-search" clearable @keyup.enter="handleSearch"
                            @click:clear="handleSearch" />
                    </VCol>
                    <VCol cols="12" md="3">
                        <VSelect v-model="selectedStatus" :items="statusOptions" label="Status"
                            placeholder="All Statuses" clearable @update:model-value="handleSearch" />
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
            <VDataTable :headers="headers as any" :items="purchaseOrders" :loading="loading"
                :items-per-page="itemsPerPage" :page="page" :items-length="totalItems"
                @update:page="page = $event; fetchPOs()" @update:items-per-page="itemsPerPage = $event; fetchPOs()">
                <template #item.po_number="{ item }">
                    <RouterLink :to="`/purchase-orders/${item.id}`"
                        class="text-primary font-weight-medium text-decoration-none">
                        {{ item.po_number }}
                    </RouterLink>
                </template>

                <template #item.amount="{ item }">
                    <strong>₱{{ item.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</strong>
                </template>

                <template #item.status="{ item }">
                    <VChip :color="getStatusColor(item.status)" size="small" class="text-uppercase">
                        {{ item.status }}
                    </VChip>
                </template>

                <template #item.actions="{ item }">
                    <VBtn icon="tabler-eye" variant="text" size="small" color="info"
                        :to="`/purchase-orders/${item.id}`" />
                    <VBtn icon="tabler-edit" variant="text" size="small" color="warning"
                        :to="`/purchase-orders/${item.id}/edit`" />
                    <VBtn icon="tabler-trash" variant="text" size="small" color="error"
                        @click="handleDelete(item.id)" />
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
