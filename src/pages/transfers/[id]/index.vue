<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

definePage({
    meta: {
        layout: 'default',
        title: 'Transfer Details',
    },
})

const route = useRoute()
const loading = ref(true)

interface Transfer {
    id: number
    date: string
    reference: string
    from_account: string
    from_account_id: number
    to_account: string
    to_account_id: number
    amount: number
    description: string
    status: string
    created_at: string
}

const transfer = ref<Transfer | null>(null)

const fetchTransferDetails = async () => {
    try {
        loading.value = true
        const transferId = route.params.id

        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        transfer.value = {
            id: Number(transferId),
            date: '2024-03-22',
            reference: 'TRF-10022',
            from_account: 'Stripe Account',
            from_account_id: 3,
            to_account: 'Chase Business',
            to_account_id: 1,
            amount: 5200.00,
            description: 'Weekly automated payout sweep from Stripe gateway to operational checking.',
            status: 'Completed',
            created_at: '2024-03-22T08:30:00Z',
        }

    } catch (error) {
        console.error('Error fetching transfer details:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchTransferDetails()
})

const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
        'Completed': 'success',
        'Pending': 'warning',
        'Failed': 'error'
    }
    return map[status] || 'primary'
}
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Transfer Receipt
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    View details of internal account movements
                </p>
            </div>
            <div class="d-flex gap-4">
                <VBtn v-if="transfer" color="warning" variant="tonal" prepend-icon="tabler-edit"
                    :to="`/transfers/${transfer.id}/edit`">
                    Edit Record
                </VBtn>
                <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/transfers">
                    Back to Limits
                </VBtn>
            </div>
        </div>

        <!-- Content Skeleton -->
        <VRow v-if="loading">
            <VCol cols="12" class="text-center">
                <VProgressCircular indeterminate color="primary" />
            </VCol>
        </VRow>

        <div v-else-if="transfer">
            <!-- Status & Amount Banner -->
            <VCard class="mb-6 bg-var-theme-surface" border>
                <VCardText class="d-flex flex-column flex-sm-row align-center justify-space-between p-6">
                    <div class="d-flex align-center gap-4 mb-4 mb-sm-0">
                        <VAvatar size="54" :color="getStatusColor(transfer.status)" variant="tonal" rounded>
                            <VIcon
                                :icon="transfer.status === 'Completed' ? 'tabler-check' : (transfer.status === 'Pending' ? 'tabler-clock' : 'tabler-x')"
                                size="28" />
                        </VAvatar>
                        <div>
                            <h3 class="text-h5 font-weight-bold mb-1">
                                ₱{{ transfer.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                            </h3>
                            <div class="d-flex align-center gap-2">
                                <span class="text-body-2 text-medium-emphasis">Reference: {{ transfer.reference
                                    }}</span>
                                <VChip :color="getStatusColor(transfer.status)" size="x-small" class="text-uppercase">
                                    {{ transfer.status }}
                                </VChip>
                            </div>
                        </div>
                    </div>

                    <div class="text-sm-right text-center">
                        <div class="text-caption text-medium-emphasis text-uppercase font-weight-medium mb-1">Transfer
                            Date</div>
                        <div class="font-weight-medium">{{ transfer.date }}</div>
                    </div>
                </VCardText>
            </VCard>

            <VRow>
                <!-- The Flow Map -->
                <VCol cols="12">
                    <VCard title="Movement Details" class="mb-6">
                        <VCardText>
                            <VRow class="align-center justify-center text-center py-4">

                                <!-- From -->
                                <VCol cols="12" md="4">
                                    <VAvatar size="64" color="error" variant="tonal" class="mb-3">
                                        <VIcon icon="tabler-arrow-up-right" size="32" />
                                    </VAvatar>
                                    <div class="text-caption text-medium-emphasis mb-1">Source Account</div>
                                    <RouterLink :to="`/bank-accounts/${transfer.from_account_id}`"
                                        class="text-h6 font-weight-bold text-decoration-none text-primary">
                                        {{ transfer.from_account }}
                                    </RouterLink>
                                </VCol>

                                <!-- visual separator -->
                                <VCol cols="12" md="2" class="d-flex justify-center py-4 py-md-0">
                                    <div class="border d-flex align-center justify-center rounded-circle"
                                        style="width: 48px; height: 48px;">
                                        <VIcon icon="tabler-arrows-right"
                                            class="text-medium-emphasis d-none d-md-block" />
                                        <VIcon icon="tabler-arrows-down"
                                            class="text-medium-emphasis d-block d-md-none" />
                                    </div>
                                </VCol>

                                <!-- To -->
                                <VCol cols="12" md="4">
                                    <VAvatar size="64" color="success" variant="tonal" class="mb-3">
                                        <VIcon icon="tabler-arrow-down-left" size="32" />
                                    </VAvatar>
                                    <div class="text-caption text-medium-emphasis mb-1">Destination Account</div>
                                    <RouterLink :to="`/bank-accounts/${transfer.to_account_id}`"
                                        class="text-h6 font-weight-bold text-decoration-none text-primary">
                                        {{ transfer.to_account }}
                                    </RouterLink>
                                </VCol>
                            </VRow>
                        </VCardText>
                        <VDivider />
                        <VCardText class="bg-var-theme-background p-4">
                            <div class="text-caption text-medium-emphasis mb-1">Description / Memo</div>
                            <p class="text-body-1 mb-0">{{ transfer.description || 'No description provided.' }}</p>
                        </VCardText>
                    </VCard>
                </VCol>
            </VRow>
        </div>

        <!-- Error State -->
        <VRow v-else>
            <VCol cols="12">
                <VAlert color="error" variant="tonal" icon="tabler-alert-circle">
                    Transfer record not found.
                </VAlert>
            </VCol>
        </VRow>
    </div>
</template>
