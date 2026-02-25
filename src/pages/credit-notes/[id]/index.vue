<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

definePage({
    meta: {
        layout: 'default',
        title: 'Credit Note Details',
    },
})

const route = useRoute()
const loading = ref(true)

interface CreditNote {
    id: number
    date: string
    reference: string
    customer: string
    customer_id: number
    amount: number
    status: string
    description: string
    created_at: string
}

const creditNote = ref<CreditNote | null>(null)

const fetchCreditNoteDetails = async () => {
    try {
        loading.value = true
        const creditNoteId = route.params.id

        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        creditNote.value = {
            id: Number(creditNoteId),
            date: '2024-03-24',
            reference: 'CN-0001',
            customer: 'Wayne Enterprises',
            customer_id: 101,
            amount: 500.00,
            status: 'Applied',
            description: 'Refund for overpayment on project milestone',
            created_at: '2024-03-24T14:20:00Z',
        }

    } catch (error) {
        console.error('Error fetching credit note details:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchCreditNoteDetails()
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
                    Credit Note {{ creditNote?.reference ? `#${creditNote.reference}` : '' }}
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    View issued customer credits and notes
                </p>
            </div>
            <div class="d-flex gap-4">
                <VBtn v-if="creditNote" color="warning" variant="tonal" prepend-icon="tabler-edit"
                    :to="`/credit-notes/${creditNote.id}/edit`">
                    Edit Note
                </VBtn>
                <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/credit-notes">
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

        <div v-else-if="creditNote">
            <VRow>
                <!-- Identity and Status Column -->
                <VCol cols="12" md="4">
                    <VCard class="mb-6 border bg-var-theme-surface h-100">
                        <VCardText class="pa-6 text-center">
                            <VAvatar size="64" color="primary" variant="tonal" class="mb-4">
                                <VIcon icon="tabler-receipt-refund" size="32" />
                            </VAvatar>

                            <div class="text-caption text-medium-emphasis text-uppercase font-weight-medium mb-1">Credit
                                Value</div>
                            <h3 class="text-h3 font-weight-bold text-primary mb-2">
                                ₱{{ creditNote.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                            </h3>

                            <VChip :color="getStatusColor(creditNote.status)" size="small" class="text-uppercase mb-6">
                                {{ creditNote.status }}
                            </VChip>

                            <VDivider class="mb-4" />

                            <div class="text-left">
                                <div class="d-flex justify-space-between mb-3">
                                    <span class="text-medium-emphasis">Issue Date</span>
                                    <span class="font-weight-medium">{{ creditNote.date }}</span>
                                </div>
                                <div class="d-flex justify-space-between mb-3">
                                    <span class="text-medium-emphasis">Reference</span>
                                    <span class="font-weight-medium">{{ creditNote.reference }}</span>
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
                                    <VIcon icon="tabler-user" />
                                </VAvatar>
                                <div>
                                    <div class="text-caption text-medium-emphasis">Issued To Customer</div>
                                    <span class="font-weight-medium text-h6">{{ creditNote.customer }}</span>
                                </div>
                            </div>
                        </VCardText>

                        <VDivider />

                        <VCardText class="bg-var-theme-background pa-6">
                            <div class="text-subtitle-2 font-weight-bold mb-2">Detailed Reason / Description</div>
                            <p class="text-body-1 mb-0" style="white-space: pre-wrap;">{{ creditNote.description }}</p>
                        </VCardText>
                    </VCard>
                </VCol>
            </VRow>
        </div>

        <!-- Error State -->
        <VRow v-else>
            <VCol cols="12">
                <VAlert color="error" variant="tonal" icon="tabler-alert-circle">
                    Credit note not found.
                </VAlert>
            </VCol>
        </VRow>
    </div>
</template>
