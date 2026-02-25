<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

definePage({
    meta: {
        layout: 'default',
        title: 'Bill Details',
    },
})

const route = useRoute()
const loading = ref(true)

interface LineItem {
    id: number
    description: string
    quantity: number
    price: number
    tax_rate: number
}

interface Bill {
    id: number
    bill_number: string
    order_number: string | null
    vendor: string
    vendor_id: number
    bill_date: string
    due_date: string
    status: string
    subtotal: number
    tax_total: number
    grand_total: number
    notes: string
    items: LineItem[]
    created_at: string
}

const bill = ref<Bill | null>(null)

const fetchBillDetails = async () => {
    try {
        loading.value = true
        const billId = route.params.id

        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 600))

        // Mock data
        bill.value = {
            id: Number(billId),
            bill_number: 'BILL-0042',
            order_number: 'PO-99120',
            vendor: 'Acme Cloud Hosting',
            vendor_id: 101,
            bill_date: '2024-03-01',
            due_date: '2024-03-31',
            status: 'Open',
            subtotal: 3200.00,
            tax_total: 250.00,
            grand_total: 3450.00,
            notes: 'Monthly enterprise tier hosting including dedicated database cluster.',
            items: [
                { id: 1, description: 'Enterprise Server Plan', quantity: 1, price: 3000.00, tax_rate: 8.0 },
                { id: 2, description: 'DDoS Protection Add-on', quantity: 1, price: 200.00, tax_rate: 5.0 },
            ],
            created_at: '2024-03-02T11:00:00Z',
        }

    } catch (error) {
        console.error('Error fetching bill details:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchBillDetails()
})

const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
        'Paid': 'success',
        'Open': 'info',
        'Partially Paid': 'primary',
        'Draft': 'secondary',
        'Overdue': 'error',
        'Cancelled': 'warning'
    }
    return map[status] || 'secondary'
}

const itemHeaders = [
    { title: 'Item / Description', key: 'description' },
    { title: 'Qty', key: 'quantity', align: 'center' },
    { title: 'Price', key: 'price', align: 'end' },
    { title: 'Tax %', key: 'tax_rate', align: 'end' },
    { title: 'Total', key: 'total', align: 'end' },
]
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Bill {{ bill?.bill_number ? `#${bill.bill_number}` : '' }}
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Detailed review of vendor invoice and line items
                </p>
            </div>
            <div class="d-flex gap-4">
                <VBtn v-if="bill" color="warning" variant="tonal" prepend-icon="tabler-edit"
                    :to="`/bills/${bill.id}/edit`">
                    Edit Bill
                </VBtn>
                <VBtn v-if="bill && bill.status !== 'Paid'" color="success" prepend-icon="tabler-cash-banknote"
                    to="/payments/create">
                    Record Payment
                </VBtn>
                <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/bills">
                    Back
                </VBtn>
            </div>
        </div>

        <!-- Content Skeleton -->
        <VRow v-if="loading">
            <VCol cols="12" class="text-center">
                <VProgressCircular indeterminate color="primary" />
            </VCol>
        </VRow>

        <div v-else-if="bill">
            <VRow>
                <!-- Document Meta / Vendor Info -->
                <VCol cols="12" md="8">
                    <VCard class="mb-6 h-100">
                        <VCardText class="pa-6">
                            <div class="d-flex justify-space-between align-start mb-6">
                                <div>
                                    <div class="text-caption text-medium-emphasis mb-1">Billed By / Vendor</div>
                                    <RouterLink :to="`/vendors/${bill.vendor_id}`"
                                        class="text-h5 font-weight-bold text-decoration-none text-primary">
                                        {{ bill.vendor }}
                                    </RouterLink>
                                </div>
                                <VChip :color="getStatusColor(bill.status)" size="small" class="text-uppercase">
                                    {{ bill.status }}
                                </VChip>
                            </div>

                            <VRow>
                                <VCol cols="6" sm="3">
                                    <div class="text-caption text-medium-emphasis">Bill Date</div>
                                    <div class="font-weight-medium">{{ bill.bill_date }}</div>
                                </VCol>
                                <VCol cols="6" sm="3">
                                    <div class="text-caption text-medium-emphasis">Due Date</div>
                                    <div class="font-weight-bold" :class="{ 'text-error': bill.status === 'Overdue' }">{{
                                        bill.due_date }}</div>
                                </VCol>
                                <VCol cols="6" sm="3">
                                    <div class="text-caption text-medium-emphasis">Internal Ref</div>
                                    <div class="font-weight-medium">{{ bill.bill_number }}</div>
                                </VCol>
                                <VCol cols="6" sm="3">
                                    <div class="text-caption text-medium-emphasis">Order/P.O. Number</div>
                                    <div class="font-weight-medium">{{ bill.order_number || 'N/A' }}</div>
                                </VCol>
                            </VRow>
                        </VCardText>
                    </VCard>
                </VCol>

                <!-- Summary Totals Block -->
                <VCol cols="12" md="4">
                    <VCard class="mb-6 border bg-var-theme-surface h-100">
                        <VCardText class="pa-6 text-center d-flex flex-column justify-center h-100">
                            <div class="text-caption text-medium-emphasis text-uppercase font-weight-medium mb-1">Total
                                Amount Due</div>
                            <h3 class="text-h3 font-weight-bold text-primary mb-4">
                                ₱{{ bill.grand_total.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                            </h3>

                            <VDivider class="mb-4" />

                            <div class="d-flex justify-space-between text-body-2 mb-2">
                                <span class="text-medium-emphasis">Subtotal</span>
                                <span>₱{{ bill.subtotal.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</span>
                            </div>
                            <div class="d-flex justify-space-between text-body-2">
                                <span class="text-medium-emphasis">Tax</span>
                                <span>₱{{ bill.tax_total.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</span>
                            </div>
                        </VCardText>
                    </VCard>
                </VCol>

                <!-- Line Items -->
                <VCol cols="12">
                    <VCard title="Line Items" class="mb-6">
                        <VCardText class="pa-0">
                            <VDataTable :headers="itemHeaders as any" :items="bill.items" hide-default-footer
                                class="elevation-0">
                                <template #item.description="{ item }">
                                    <span class="font-weight-medium">{{ item.description }}</span>
                                </template>
                                <template #item.price="{ item }">
                                    ₱{{ item.price.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                                </template>
                                <template #item.tax_rate="{ item }">
                                    {{ item.tax_rate }}%
                                </template>
                                <template #item.total="{ item }">
                                    <span class="font-weight-bold">
                                        ₱{{ ((item.quantity * item.price) * (1 + item.tax_rate /
                                            100)).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                                    </span>
                                </template>
                            </VDataTable>
                        </VCardText>

                        <VDivider />

                        <VCardText class="bg-var-theme-background p-4" v-if="bill.notes">
                            <div class="text-caption text-medium-emphasis mb-1">Notes / Terms</div>
                            <p class="text-body-1 mb-0">{{ bill.notes }}</p>
                        </VCardText>
                    </VCard>
                </VCol>
            </VRow>
        </div>

        <!-- Error State -->
        <VRow v-else>
            <VCol cols="12">
                <VAlert color="error" variant="tonal" icon="tabler-alert-circle">
                    Bill not found.
                </VAlert>
            </VCol>
        </VRow>
    </div>
</template>
