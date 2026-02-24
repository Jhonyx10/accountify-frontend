<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Orders',
    },
})

interface Order {
    id: number
    order_id: string
    name: string
    email: string
    plan_name: string
    price: number
    price_currency: string
    payment_status: string
    payment_type: string
    created_at: string
    is_refund: number
}

const orders = ref<Order[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)

const statusOptions = [
    { title: 'Succeeded', value: 'succeeded' },
    { title: 'Pending', value: 'pending' },
    { title: 'Failed', value: 'failed' },
]

const headers = [
    { title: 'Order ID', key: 'order_id', sortable: true },
    { title: 'Customer', key: 'customer', sortable: false },
    { title: 'Plan', key: 'plan', sortable: false },
    { title: 'Amount', key: 'price', sortable: true },
    { title: 'Date', key: 'created_at', sortable: true },
    { title: 'Payment', key: 'payment', sortable: false },
    { title: 'Status', key: 'payment_status', sortable: true },
    { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch items
const fetchOrders = async () => {
    try {
        loading.value = true
        // Simulate API
        await new Promise(resolve => setTimeout(resolve, 600))

        // Mock data
        let data = [
            {
                id: 1,
                order_id: 'ORD-000003',
                name: 'TechNova Group',
                email: 'billing@technova.com',
                plan_name: 'Pro Plan',
                price: 49.99,
                price_currency: 'PHP',
                payment_status: 'succeeded',
                payment_type: 'Stripe',
                created_at: '2024-03-12T10:15:00Z',
                is_refund: 0,
            },
            {
                id: 2,
                order_id: 'ORD-000002',
                name: 'Acme Corp',
                email: 'finance@acme.com',
                plan_name: 'Basic Plan',
                price: 19.99,
                price_currency: 'PHP',
                payment_status: 'succeeded',
                payment_type: 'PayPal',
                created_at: '2024-03-10T08:30:00Z',
                is_refund: 1,
            },
            {
                id: 3,
                order_id: 'ORD-000001',
                name: 'Global Industries',
                email: 'account@global.com',
                plan_name: 'Pro Plan',
                price: 49.99,
                price_currency: 'PHP',
                payment_status: 'failed',
                payment_type: 'Stripe',
                created_at: '2024-03-05T14:45:00Z',
                is_refund: 0,
            }
        ]

        if (selectedStatus.value) {
            data = data.filter(o => o.payment_status === selectedStatus.value)
        }

        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(o =>
                o.order_id.toLowerCase().includes(q) ||
                o.name.toLowerCase().includes(q) ||
                o.email.toLowerCase().includes(q)
            )
        }

        orders.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching orders:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchOrders()
})

const handleSearch = () => {
    page.value = 1
    fetchOrders()
}

const handleRefund = async (id: number) => {
    if (confirm('Are you sure you want to mark this order as refunded?')) {
        console.log('Refund order:', id)
        // Refresh mock state
        const idx = orders.value.findIndex(o => o.id === id)
        if (idx !== -1) {
            orders.value[idx].is_refund = 1
        }
    }
}

const getStatusColor = (status: string) => {
    if (status === 'succeeded') return 'success'
    if (status === 'failed') return 'error'
    if (status === 'pending') return 'warning'
    return 'secondary'
}

</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Orders
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    View subscription transactions and payment history.
                </p>
            </div>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" placeholder="Search order ID, name, email..."
                            prepend-inner-icon="tabler-search" clearable @keyup.enter="handleSearch"
                            @click:clear="handleSearch" hide-details />
                    </VCol>
                    <VCol cols="12" md="3">
                        <VSelect v-model="selectedStatus" :items="statusOptions" label="Payment Status"
                            placeholder="All Statuses" clearable @update:model-value="handleSearch" hide-details />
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
            <VDataTable :headers="headers as any" :items="orders" :loading="loading" :items-per-page="itemsPerPage"
                :page="page" :items-length="totalItems" @update:page="page = $event; fetchOrders()"
                @update:items-per-page="itemsPerPage = $event; fetchOrders()">

                <template #item.order_id="{ item }">
                    <span class="font-weight-medium font-monospace text-primary">{{ item.order_id }}</span>
                </template>

                <template #item.customer="{ item }">
                    <div class="d-flex flex-column">
                        <span class="font-weight-medium text-high-emphasis">{{ item.name }}</span>
                        <span class="text-caption text-medium-emphasis">{{ item.email }}</span>
                    </div>
                </template>

                <template #item.plan="{ item }">
                    <VChip variant="tonal" size="small" color="primary">{{ item.plan_name }}</VChip>
                </template>

                <template #item.price="{ item }">
                    <span class="font-weight-bold">₱{{ Number(item.price).toLocaleString('en-PH', {
                        minimumFractionDigits: 2
                    }) }} <span class="text-caption text-medium-emphasis">{{
                            item.price_currency }}</span></span>
                </template>

                <template #item.created_at="{ item }">
                    <span>{{ new Date(item.created_at).toLocaleDateString() }}</span>
                </template>

                <template #item.payment="{ item }">
                    <span class="font-weight-medium">{{ item.payment_type }}</span>
                </template>

                <template #item.payment_status="{ item }">
                    <div class="d-flex align-center gap-2">
                        <VChip :color="getStatusColor(item.payment_status)" size="small" class="text-capitalize">
                            {{ item.payment_status }}
                        </VChip>
                        <VTooltip v-if="item.is_refund == 1" text="Refunded">
                            <template #activator="{ props }">
                                <VIcon v-bind="props" icon="tabler-receipt-refund" color="warning" size="20" />
                            </template>
                        </VTooltip>
                    </div>
                </template>

                <template #item.actions="{ item }">
                    <VBtn v-if="item.payment_status === 'succeeded' && item.is_refund == 0"
                        prepend-icon="tabler-cash-banknote" variant="text" size="small" color="error"
                        @click="handleRefund(item.id)">
                        Refund
                    </VBtn>
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
