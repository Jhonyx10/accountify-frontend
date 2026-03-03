<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { $api } from '@/utils/api'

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

        let url = `/orders?page=${page.value}&per_page=${itemsPerPage.value}`

        if (selectedStatus.value) {
            url += `&payment_status=${selectedStatus.value}`
        }

        if (search.value) {
            url += `&search=${search.value}`
        }

        const response = await $api(url)
        orders.value = response?.data ?? []
        totalItems.value = response?.meta?.total ?? orders.value.length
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
        try {
            await $api(`/orders/${id}/refund`, { method: 'POST' })
            fetchOrders()
            alert('Order marked as refunded.')
        } catch (error: any) {
            console.error('Error refunding order:', error)
            alert(error?.response?._data?.message || 'Failed to refund order')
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
