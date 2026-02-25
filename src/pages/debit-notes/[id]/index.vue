<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

definePage({
    meta: {
        layout: 'default',
        title: 'Debit Note Details',
    },
})

const route = useRoute()
const loading = ref(true)

interface DebitNote {
    id: number
    date: string
    reference: string
    vendor: string
    vendor_id: number
    amount: number
    status: string
    description: string
    created_at: string
}

const debitNote = ref<DebitNote | null>(null)

const fetchDebitNoteDetails = async () => {
    try {
        loading.value = true
        const debitNoteId = route.params.id

        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        debitNote.value = {
            id: Number(debitNoteId),
            date: '2024-03-24',
            reference: 'DN-0001',
            vendor: 'Acme Cloud Hosting',
            vendor_id: 101,
            amount: 150.00,
            status: 'Applied',
            description: 'SLA downtime compensation. Deducted from next month invoice.',
            created_at: '2024-03-24T14:20:00Z',
        }

    } catch (error) {
        console.error('Error fetching debit note details:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchDebitNoteDetails()
})

const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
        'Applied': 'success',
        'Sent': 'primary',
        'Draft': 'warning'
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
                    Debit Note {{ debitNote?.reference ? `#${debitNote.reference}` : '' }}
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    View vendor deduction particulars
                </p>
            </div>
            <div class="d-flex gap-4">
                <VBtn v-if="debitNote" color="warning" variant="tonal" prepend-icon="tabler-edit"
                    :to="`/debit-notes/${debitNote.id}/edit`">
                    Edit Note
                </VBtn>
                <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/debit-notes">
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

        <div v-else-if="debitNote">
            <VRow>
                <!-- Identity and Status Column -->
                <VCol cols="12" md="4">
                    <VCard class="mb-6 border bg-var-theme-surface h-100">
                        <VCardText class="pa-6 text-center">
                            <VAvatar size="64" color="info" variant="tonal" class="mb-4">
                                <VIcon icon="tabler-receipt-tax" size="32" />
                            </VAvatar>

                            <div class="text-caption text-medium-emphasis text-uppercase font-weight-medium mb-1">Debit
                                Value</div>
                            <h3 class="text-h3 font-weight-bold text-info mb-2">
                                ₱{{ debitNote.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                            </h3>

                            <VChip :color="getStatusColor(debitNote.status)" size="small" class="text-uppercase mb-6">
                                {{ debitNote.status }}
                            </VChip>

                            <VDivider class="mb-4" />

                            <div class="text-left">
                                <div class="d-flex justify-space-between mb-3">
                                    <span class="text-medium-emphasis">Issue Date</span>
                                    <span class="font-weight-medium">{{ debitNote.date }}</span>
                                </div>
                                <div class="d-flex justify-space-between mb-3">
                                    <span class="text-medium-emphasis">Reference</span>
                                    <span class="font-weight-medium">{{ debitNote.reference }}</span>
                                </div>
                            </div>

                        </VCardText>
                    </VCard>
                </VCol>

                <!-- Descriptive Metadata -->
                <VCol cols="12" md="8">
                    <VCard title="Note Particulars" class="mb-6">
                        <VCardText>
                            <div class="d-flex align-center gap-3 mb-4">
                                <VAvatar color="secondary" variant="tonal" rounded>
                                    <VIcon icon="tabler-building-store" />
                                </VAvatar>
                                <div>
                                    <div class="text-caption text-medium-emphasis">Issued To Vendor</div>
                                    <span class="font-weight-medium text-h6">{{ debitNote.vendor }}</span>
                                </div>
                            </div>
                        </VCardText>

                        <VDivider />

                        <VCardText class="bg-var-theme-background pa-6">
                            <div class="text-subtitle-2 font-weight-bold mb-2">Detailed Reason / Description</div>
                            <p class="text-body-1 mb-0" style="white-space: pre-wrap;">{{ debitNote.description }}</p>
                        </VCardText>
                    </VCard>
                </VCol>
            </VRow>
        </div>

        <!-- Error State -->
        <VRow v-else>
            <VCol cols="12">
                <VAlert color="error" variant="tonal" icon="tabler-alert-circle">
                    Debit note not found.
                </VAlert>
            </VCol>
        </VRow>
    </div>
</template>
