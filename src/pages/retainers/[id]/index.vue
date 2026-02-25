<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

definePage({
    meta: {
        layout: 'default',
        title: 'Retainer Details',
    },
})

const route = useRoute()
const loading = ref(true)

interface LineItem {
    id: number
    description: string
    price: number
    tax_amount: number
    total: number
}

interface Retainer {
    id: number
    retainer_id: string
    customer_name: string
    issue_date: string
    status: string
    subtotal: number
    total_tax: number
    grand_total: number
    notes: string
    items: LineItem[]
}

const retainer = ref<Retainer | null>(null)

const fetchRetainerDetails = async () => {
    try {
        loading.value = true
        const retainerId = route.params.id

        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        retainer.value = {
            id: Number(retainerId),
            retainer_id: '#RET00001',
            customer_name: 'John Doe',
            issue_date: '2024-03-01',
            status: 'Accepted',
            subtotal: 5000.00,
            total_tax: 250.00,
            grand_total: 5250.00,
            notes: 'Initial retainer for Q2 marketing engagement.',
            items: [
                { id: 1, description: 'Marketing Retainer Fee', price: 5000.00, tax_amount: 250.00, total: 5250.00 },
            ]
        }

    } catch (error) {
        console.error('Error fetching retainer details:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchRetainerDetails()
})

const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
        'Draft': 'secondary',
        'Sent': 'info',
        'Accepted': 'success',
        'Declined': 'error'
    }
    return map[status] || 'primary'
}

const headers = [
    { title: 'Description', key: 'description' },
    { title: 'Amount', key: 'price' },
    { title: 'Tax', key: 'tax_amount' },
    { title: 'Total', key: 'total', align: 'end' },
]
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Retainer {{ retainer?.retainer_id || '' }}
                </h2>
            </div>
            <div class="d-flex gap-4">
                <VBtn v-if="retainer" color="warning" variant="tonal" prepend-icon="tabler-edit"
                    :to="`/retainers/${retainer.id}/edit`">
                    Edit
                </VBtn>
                <VBtn v-if="retainer" color="info" variant="tonal" prepend-icon="tabler-printer">
                    Print/PDF
                </VBtn>
                <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/retainers">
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

        <div v-else-if="retainer">
            <VRow>
                <VCol cols="12" md="4">
                    <VCard class="h-100">
                        <VCardText>
                            <h6 class="text-h6 mb-4">Customer Details</h6>
                            <div class="d-flex align-center gap-3 mb-4">
                                <VAvatar color="primary" variant="tonal">
                                    <span class="font-weight-bold">{{ retainer.customer_name.charAt(0) }}</span>
                                </VAvatar>
                                <div>
                                    <h6 class="text-subtitle-1 font-weight-bold">{{ retainer.customer_name }}</h6>
                                </div>
                            </div>
                        </VCardText>
                    </VCard>
                </VCol>

                <VCol cols="12" md="8">
                    <VCard class="h-100">
                        <VCardText>
                            <VRow>
                                <VCol cols="6" sm="4">
                                    <div class="text-caption text-medium-emphasis">Status</div>
                                    <VChip :color="getStatusColor(retainer.status)" size="small"
                                        class="text-uppercase mt-1">
                                        {{ retainer.status }}
                                    </VChip>
                                </VCol>
                                <VCol cols="6" sm="4">
                                    <div class="text-caption text-medium-emphasis">Issue Date</div>
                                    <div class="font-weight-medium mt-1">{{ retainer.issue_date }}</div>
                                </VCol>
                                <VCol cols="6" sm="4">
                                    <div class="text-caption text-medium-emphasis">Grand Total</div>
                                    <div class="font-weight-bold text-primary mt-1">₱{{ retainer.grand_total.toFixed(2)
                                        }}</div>
                                </VCol>
                            </VRow>
                        </VCardText>
                    </VCard>
                </VCol>
            </VRow>

            <VCard class="mt-6">
                <VCardTitle>Itemized Details</VCardTitle>
                <VDataTable :headers="headers as any" :items="retainer.items" :items-per-page="-1" hide-default-footer
                    class="elevation-0 border-t">
                    <template #item.price="{ item }">
                        ₱{{ item.price.toFixed(2) }}
                    </template>
                    <template #item.tax_amount="{ item }">
                        ₱{{ item.tax_amount.toFixed(2) }}
                    </template>
                    <template #item.total="{ item }">
                        ₱{{ item.total.toFixed(2) }}
                    </template>
                </VDataTable>

                <VDivider />

                <div class="d-flex justify-end pa-6 bg-var-theme-surface">
                    <div style="min-width: 300px;">
                        <div class="d-flex justify-space-between mb-2">
                            <span class="text-body-1">Subtotal:</span>
                            <span class="text-body-1 font-weight-medium">₱{{ retainer.subtotal.toFixed(2) }}</span>
                        </div>
                        <div class="d-flex justify-space-between mb-2">
                            <span class="text-body-1">Total Tax:</span>
                            <span class="text-body-1 font-weight-medium">₱{{ retainer.total_tax.toFixed(2) }}</span>
                        </div>
                        <VDivider class="my-3" />
                        <div class="d-flex justify-space-between align-center">
                            <span class="text-h6 font-weight-bold">Grand Total:</span>
                            <span class="text-h5 font-weight-bold text-primary">₱{{ retainer.grand_total.toFixed(2)
                                }}</span>
                        </div>
                    </div>
                </div>
            </VCard>

            <VCard class="mt-6" v-if="retainer.notes">
                <VCardTitle>Notes / Terms</VCardTitle>
                <VCardText class="text-body-1">
                    {{ retainer.notes }}
                </VCardText>
            </VCard>

        </div>

        <!-- Error State -->
        <VRow v-else>
            <VCol cols="12">
                <VAlert color="error" variant="tonal" icon="tabler-alert-circle">
                    Retainer not found.
                </VAlert>
            </VCol>
        </VRow>
    </div>
</template>
