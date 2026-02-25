<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

definePage({
    meta: {
        layout: 'default',
        title: 'Revenue Details',
    },
})

const route = useRoute()
const loading = ref(true)

interface Revenue {
    id: number
    date: string
    amount: number
    account: string
    account_id: number
    customer: string | null
    customer_id: number | null
    category: string
    reference: string
    description: string
    payment_method: string
    created_at: string
}

const revenue = ref<Revenue | null>(null)

const fetchRevenueDetails = async () => {
    try {
        loading.value = true
        const revenueId = route.params.id

        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        revenue.value = {
            id: Number(revenueId),
            date: '2024-03-22',
            amount: 4500.00,
            account: 'Chase Business',
            account_id: 1,
            customer: 'Wayne Enterprises',
            customer_id: 101,
            category: 'Consulting',
            reference: 'INV-10022',
            description: 'Payment for Q1 strategic consulting sessions. Paid via wire transfer.',
            payment_method: 'Bank Transfer',
            created_at: '2024-03-22T10:15:00Z',
        }

    } catch (error) {
        console.error('Error fetching revenue details:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchRevenueDetails()
})
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Revenue Receipt
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    View details of logged incoming funds
                </p>
            </div>
            <div class="d-flex gap-4">
                <VBtn v-if="revenue" color="warning" variant="tonal" prepend-icon="tabler-edit"
                    :to="`/revenues/${revenue.id}/edit`">
                    Edit Record
                </VBtn>
                <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/revenues">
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

        <div v-else-if="revenue">
            <VRow>
                <VCol cols="12" md="4">
                    <!-- Summary Card -->
                    <VCard class="h-100 text-center custom-padding border bg-var-theme-surface">
                        <VCardText class="pa-6">
                            <VAvatar size="64" color="success" variant="tonal" class="mb-4">
                                <VIcon icon="tabler-coin" size="32" />
                            </VAvatar>

                            <div class="text-caption text-medium-emphasis text-uppercase font-weight-medium mb-1">Total
                                Amount</div>
                            <h3 class="text-h3 font-weight-bold text-success mb-2">
                                +₱{{ revenue.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                            </h3>

                            <VChip color="info" size="small" variant="tonal" class="mb-6">
                                {{ revenue.category }}
                            </VChip>

                            <VDivider class="mb-4" />

                            <div class="text-left">
                                <div class="d-flex justify-space-between mb-3">
                                    <span class="text-medium-emphasis">Date of Receipt</span>
                                    <span class="font-weight-medium">{{ revenue.date }}</span>
                                </div>
                                <div class="d-flex justify-space-between mb-3">
                                    <span class="text-medium-emphasis">Reference</span>
                                    <span class="font-weight-medium">{{ revenue.reference }}</span>
                                </div>
                                <div class="d-flex justify-space-between">
                                    <span class="text-medium-emphasis">Method</span>
                                    <span class="font-weight-medium">{{ revenue.payment_method }}</span>
                                </div>
                            </div>
                        </VCardText>
                    </VCard>
                </VCol>

                <VCol cols="12" md="8">
                    <!-- Relational Data -->
                    <VCard title="Transaction Details" class="mb-6">
                        <VCardText>
                            <VRow>
                                <VCol cols="12" sm="6">
                                    <div class="d-flex align-center gap-3 mb-2">
                                        <VAvatar color="primary" variant="tonal" rounded>
                                            <VIcon icon="tabler-building-bank" />
                                        </VAvatar>
                                        <div>
                                            <div class="text-caption text-medium-emphasis">Deposited To Account</div>
                                            <RouterLink :to="`/bank-accounts/${revenue.account_id}`"
                                                class="font-weight-medium text-primary text-decoration-none">
                                                {{ revenue.account }}
                                            </RouterLink>
                                        </div>
                                    </div>
                                </VCol>

                                <VCol cols="12" sm="6">
                                    <div class="d-flex align-center gap-3 mb-2" v-if="revenue.customer">
                                        <VAvatar color="secondary" variant="tonal" rounded>
                                            <VIcon icon="tabler-user" />
                                        </VAvatar>
                                        <div>
                                            <div class="text-caption text-medium-emphasis">Source / Customer</div>
                                            <!-- Assuming customers link to somewhere, or text if none -->
                                            <span class="font-weight-medium">{{ revenue.customer }}</span>
                                        </div>
                                    </div>
                                    <div v-else class="text-medium-emphasis font-italic mt-2">
                                        No associated customer.
                                    </div>
                                </VCol>
                            </VRow>
                        </VCardText>

                        <VDivider />

                        <VCardText class="bg-var-theme-background p-4">
                            <div class="text-caption text-medium-emphasis mb-1">Description / Memo</div>
                            <p class="text-body-1 mb-0">{{ revenue.description || 'No description provided.' }}</p>
                        </VCardText>
                    </VCard>

                    <!-- System Meta -->
                    <VCard>
                        <VCardText class="d-flex align-center justify-space-between text-caption text-medium-emphasis">
                            <span>System Record ID: {{ revenue.id }}</span>
                            <span>Logged At: {{ new Date(revenue.created_at).toLocaleString() }}</span>
                        </VCardText>
                    </VCard>
                </VCol>
            </VRow>
        </div>

        <!-- Error State -->
        <VRow v-else>
            <VCol cols="12">
                <VAlert color="error" variant="tonal" icon="tabler-alert-circle">
                    Revenue record not found.
                </VAlert>
            </VCol>
        </VRow>
    </div>
</template>
