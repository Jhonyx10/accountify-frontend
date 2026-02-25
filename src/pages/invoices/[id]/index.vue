<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

definePage({
    meta: {
        layout: 'default',
        title: 'Invoice Details',
    },
})

interface InvoiceItem {
    id: number
    description: string
    quantity: number
    price: number
    total: number
}

interface Invoice {
    id: number
    invoice_id: string
    customer_name: string
    issue_date: string
    due_date: string
    status: string
    notes?: string
    items: InvoiceItem[]
    subtotal: number
    tax_total: number
    grand_total: number
}

const invoice = ref<Invoice | null>(null)
const loading = ref(true)

const fetchInvoice = async (id: string) => {
    loading.value = true
    try {
        // Mock data for invoice details
        setTimeout(() => {
            invoice.value = {
                id: Number(id),
                invoice_id: `INV-000${id}`,
                customer_name: 'John Doe',
                issue_date: '2024-01-15',
                due_date: '2024-02-15',
                status: 'paid',
                notes: 'Thank you for your business.',
                items: [
                    { id: 1, description: 'Web Development Services', quantity: 1, price: 1500, total: 1500 },
                    { id: 2, description: 'Server Hosting (1 Year)', quantity: 1, price: 200, total: 200 }
                ],
                subtotal: 1700,
                tax_total: 170, // Assuming 10% tax
                grand_total: 1870
            }
            loading.value = false
        }, 500)
    } catch (error) {
        console.error('Error fetching invoice:', error)
        loading.value = false
    }
}

onMounted(() => {
    if (route.params.id) {
        fetchInvoice(route.params.id as string)
    }
})

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
    }).format(value)
}

const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
        draft: 'secondary',
        sent: 'info',
        paid: 'success',
        overdue: 'error',
    }
    return colors[status] || 'secondary'
}
</script>

<template>
    <div>
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Invoice Details
                </h2>
                <div class="d-flex align-center gap-2">
                    <p class="text-body-2 text-medium-emphasis mb-0">
                        View details for Invoice {{ invoice?.invoice_id || route.params.id }}
                    </p>
                    <VChip v-if="invoice" :color="getStatusColor(invoice.status)" size="small" class="ml-2">
                        {{ invoice.status.toUpperCase() }}
                    </VChip>
                </div>
            </div>
            <div class="d-flex gap-4">
                <VBtn variant="tonal" color="secondary" to="/invoices">
                    Back
                </VBtn>
                <VBtn color="primary" append-icon="tabler-download">
                    Download PDF
                </VBtn>
            </div>
        </div>

        <VCard v-if="loading" class="mb-6 pa-6 text-center">
            <VProgressCircular indeterminate color="primary" />
        </VCard>

        <VRow v-else-if="invoice">
            <VCol cols="12" md="8">
                <VCard class="mb-6">
                    <VCardText>
                        <VRow>
                            <VCol cols="12" sm="6" class="mb-4">
                                <h6 class="text-h6 mb-2">Billed To:</h6>
                                <div class="text-body-1">{{ invoice.customer_name }}</div>
                            </VCol>

                            <VCol cols="12" sm="6" class="mb-4">
                                <div class="d-flex justify-sm-end text-sm-right">
                                    <div>
                                        <div class="mb-1">
                                            <span class="font-weight-bold me-2">Invoice No:</span>
                                            <span>{{ invoice.invoice_id }}</span>
                                        </div>
                                        <div class="mb-1">
                                            <span class="font-weight-bold me-2">Issue Date:</span>
                                            <span>{{ new Date(invoice.issue_date).toLocaleDateString() }}</span>
                                        </div>
                                        <div>
                                            <span class="font-weight-bold me-2">Due Date:</span>
                                            <span>{{ new Date(invoice.due_date).toLocaleDateString() }}</span>
                                        </div>
                                    </div>
                                </div>
                            </VCol>
                        </VRow>

                        <VTable class="text-no-wrap mt-6">
                            <thead>
                                <tr>
                                    <th class="text-uppercase font-weight-bold">Item Description</th>
                                    <th class="text-uppercase font-weight-bold text-center">Qty</th>
                                    <th class="text-uppercase font-weight-bold text-right">Price</th>
                                    <th class="text-uppercase font-weight-bold text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="item in invoice.items" :key="item.id">
                                    <td>{{ item.description }}</td>
                                    <td class="text-center">{{ item.quantity }}</td>
                                    <td class="text-right">{{ formatCurrency(item.price) }}</td>
                                    <td class="text-right font-weight-bold">{{ formatCurrency(item.total) }}</td>
                                </tr>
                            </tbody>
                        </VTable>
                    </VCardText>
                </VCard>

                <VCard v-if="invoice.notes">
                    <VCardText>
                        <h6 class="text-h6 mb-2">Notes</h6>
                        <p class="mb-0 text-body-1">{{ invoice.notes }}</p>
                    </VCardText>
                </VCard>
            </VCol>

            <VCol cols="12" md="4">
                <VCard class="mb-6">
                    <VCardText>
                        <div class="d-flex justify-space-between mb-4">
                            <span class="text-medium-emphasis">Subtotal</span>
                            <span class="font-weight-medium">{{ formatCurrency(invoice.subtotal) }}</span>
                        </div>
                        <div class="d-flex justify-space-between mb-4">
                            <span class="text-medium-emphasis">Tax</span>
                            <span class="font-weight-medium">{{ formatCurrency(invoice.tax_total) }}</span>
                        </div>
                        <VDivider class="mb-4" />
                        <div class="d-flex justify-space-between align-center mb-2">
                            <span class="text-h6 font-weight-bold">Total Due</span>
                            <span class="text-h6 font-weight-bold text-primary">{{ formatCurrency(invoice.grand_total)
                                }}</span>
                        </div>
                    </VCardText>
                </VCard>
            </VCol>
        </VRow>

        <VCard v-else class="pa-6 text-center">
            <VCardText>
                <div class="text-h6 text-error">Invoice not found</div>
                <VBtn class="mt-4" to="/invoices">Return to Invoices</VBtn>
            </VCardText>
        </VCard>
    </div>
</template>
