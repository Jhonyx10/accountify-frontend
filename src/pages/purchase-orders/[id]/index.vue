<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

definePage({
    meta: {
        title: 'View Purchase Order',
        layout: 'default'
    },
})

const route = useRoute()
const router = useRouter()
const poId = route.params.id

const loading = ref(true)

// Mock Data
const purchaseOrder = ref({
    id: Number(poId),
    po_number: `PO-000${poId}`,
    vendor: 'Acme Cloud Hosting',
    vendor_email: 'billing@acmecloud.com',
    vendor_phone: '+1 800 555 0199',
    vendor_address: '123 Cloud Way\nServer City, TX 78000',
    po_date: '2024-03-01',
    delivery_date: '2024-03-31',
    status: 'Sent',
    notes: 'Please expedite delivery if possible.',
    items: [
        { id: 1, description: 'Web Development Services', quantity: 1, price: 1500, tax_rate: 0, total: 1500 },
        { id: 2, description: 'Server Hosting (1 Year)', quantity: 1, price: 200, tax_rate: 0, total: 200 }
    ]
})

const subTotal = computed(() => {
    return purchaseOrder.value.items.reduce((acc, item) => acc + item.total, 0)
})

const totalTax = computed(() => {
    return purchaseOrder.value.items.reduce((acc, item) => acc + (item.total * (item.tax_rate / 100)), 0)
})

const grandTotal = computed(() => {
    return subTotal.value + totalTax.value
})

const fetchPO = async () => {
    try {
        loading.value = true
        // TODO: Actual API fetch using `poId`
        await new Promise(resolve => setTimeout(resolve, 500))
    } catch (error) {
        console.error('Error fetching PO:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchPO()
})

const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
        'Billed': 'success',
        'Sent': 'info',
        'Draft': 'secondary',
        'Canceled': 'error'
    }
    return map[status] || 'secondary'
}

const printPO = () => {
    window.print()
}
</script>

<template>
    <div v-if="loading" class="d-flex justify-center align-center" style="min-height: 400px;">
        <VProgressCircular indeterminate color="primary" />
    </div>

    <div v-else>
        <!-- Header Actions -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div class="d-flex align-center gap-4">
                <VBtn icon="tabler-arrow-left" variant="text" to="/purchase-orders" />
                <div>
                    <h2 class="text-h4 font-weight-bold mb-1 d-flex align-center gap-4">
                        {{ purchaseOrder.po_number }}
                        <VChip :color="getStatusColor(purchaseOrder.status)" size="small" class="text-uppercase">
                            {{ purchaseOrder.status }}
                        </VChip>
                    </h2>
                    <p class="text-body-2 text-medium-emphasis">
                        Purchase Order Details
                    </p>
                </div>
            </div>
            <div class="d-flex gap-4">
                <VBtn variant="tonal" color="secondary" prepend-icon="tabler-printer" @click="printPO">
                    Print
                </VBtn>
                <VBtn color="primary" prepend-icon="tabler-edit" :to="`/purchase-orders/${poId}/edit`">
                    Edit Order
                </VBtn>
            </div>
        </div>

        <VRow>
            <VCol cols="12" md="8">
                <!-- PO Document Preview -->
                <VCard class="pa-8">
                    <!-- PO Header Info -->
                    <VRow class="mb-8">
                        <VCol cols="12" sm="6">
                            <h3 class="text-h6 font-weight-bold mb-4">Vendor Info</h3>
                            <div class="text-body-1 font-weight-medium text-high-emphasis mb-1">
                                {{ purchaseOrder.vendor }}
                            </div>
                            <div class="text-body-2 text-medium-emphasis mb-1">
                                {{ purchaseOrder.vendor_email }}
                            </div>
                            <div class="text-body-2 text-medium-emphasis mb-1">
                                {{ purchaseOrder.vendor_phone }}
                            </div>
                            <div class="text-body-2 text-medium-emphasis" style="white-space: pre-line;">
                                {{ purchaseOrder.vendor_address }}
                            </div>
                        </VCol>

                        <VCol cols="12" sm="6" class="text-sm-right">
                            <h3 class="text-h6 font-weight-bold mb-4">Order Details</h3>
                            <div class="d-flex justify-sm-end gap-2 mb-1">
                                <span class="text-medium-emphasis">Order Date:</span>
                                <span class="font-weight-medium">{{ purchaseOrder.po_date }}</span>
                            </div>
                            <div class="d-flex justify-sm-end gap-2 mb-1">
                                <span class="text-medium-emphasis">Delivery Date:</span>
                                <span class="font-weight-medium">{{ purchaseOrder.delivery_date }}</span>
                            </div>
                        </VCol>
                    </VRow>

                    <!-- Items Table -->
                    <VTable class="mb-8 text-no-wrap">
                        <thead>
                            <tr>
                                <th class="text-uppercase text-caption font-weight-bold">Description</th>
                                <th class="text-uppercase text-caption font-weight-bold text-center">Qty</th>
                                <th class="text-uppercase text-caption font-weight-bold text-end">Price</th>
                                <th class="text-uppercase text-caption font-weight-bold text-end">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="item in purchaseOrder.items" :key="item.id">
                                <td>{{ item.description }}</td>
                                <td class="text-center">{{ item.quantity }}</td>
                                <td class="text-end">₱{{ item.price.toLocaleString('en-PH', {
                                    minimumFractionDigits: 2
                                    }) }}</td>
                                <td class="text-end font-weight-medium">₱{{ item.total.toLocaleString('en-PH', {
                                    minimumFractionDigits: 2 }) }}</td>
                            </tr>
                        </tbody>
                    </VTable>

                    <!-- Totals -->
                    <VRow>
                        <VCol cols="12" sm="6">
                            <div v-if="purchaseOrder.notes">
                                <h4 class="text-subtitle-2 font-weight-bold mb-2">Notes</h4>
                                <p class="text-body-2 text-medium-emphasis">{{ purchaseOrder.notes }}</p>
                            </div>
                        </VCol>
                        <VCol cols="12" sm="6">
                            <VTable class="text-no-wrap">
                                <tbody>
                                    <tr>
                                        <td class="text-end text-medium-emphasis">Subtotal</td>
                                        <td class="text-end font-weight-medium">₱{{ subTotal.toLocaleString('en-PH', {
                                            minimumFractionDigits: 2 }) }}</td>
                                    </tr>
                                    <tr>
                                        <td class="text-end text-medium-emphasis">Tax</td>
                                        <td class="text-end font-weight-medium">₱{{ totalTax.toLocaleString('en-PH', {
                                            minimumFractionDigits: 2 }) }}</td>
                                    </tr>
                                    <tr class="bg-var-theme-background">
                                        <td class="text-end font-weight-bold">Total</td>
                                        <td class="text-end font-weight-bold text-primary">₱{{
                                            grandTotal.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</td>
                                    </tr>
                                </tbody>
                            </VTable>
                        </VCol>
                    </VRow>
                </VCard>
            </VCol>

            <!-- Sidebar Actions -->
            <VCol cols="12" md="4">
                <VCard title="Order Actions" class="mb-6">
                    <VCardText class="d-flex flex-column gap-4">
                        <VBtn color="primary" block prepend-icon="tabler-mail">
                            Send Email to Vendor
                        </VBtn>
                        <VBtn color="success" block variant="tonal" prepend-icon="tabler-file-invoice">
                            Convert to Bill
                        </VBtn>
                        <VBtn color="error" block variant="text">
                            Cancel Order
                        </VBtn>
                    </VCardText>
                </VCard>
            </VCol>
        </VRow>
    </div>
</template>

<style scoped>
@media print {
    .v-application {
        background: white !important;
    }

    .v-card {
        box-shadow: none !important;
    }

    /* Hide navigation/headers when printing */
    nav,
    header,
    .v-btn {
        display: none !important;
    }
}
</style>
