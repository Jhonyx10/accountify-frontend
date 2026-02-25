<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

definePage({
    meta: {
        layout: 'default',
        title: 'View Contract',
        navActiveLink: 'contracts',
    },
})

const route = useRoute()
const contractId = route.params.id

const loading = ref(true)

const contract = ref({
    subject: '',
    customer_name: '',
    type_name: '',
    value: 0,
    start_date: '',
    end_date: '',
    edit_status: '',
    description: '',
    notes: '',
    created_at: '',
})

onMounted(async () => {
    loading.value = true
    try {
        // Simulate API
        await new Promise(resolve => setTimeout(resolve, 800))

        contract.value = {
            subject: 'Annual Maintenance Contract 2024',
            customer_name: 'Acme Corp',
            type_name: 'Maintenance',
            value: 12000.00,
            start_date: '2024-01-01',
            end_date: '2024-12-31',
            edit_status: 'accepted',
            description: 'This contract covers all routine maintenance for server infrastructure.',
            notes: 'Client requested quarterly check-in meetings.',
            created_at: '2023-12-15T10:00:00Z',
        }
    } catch (e) {
        console.error(e)
    } finally {
        loading.value = false
    }
})

const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
        'pending': 'warning',
        'accepted': 'success',
        'declined': 'error',
    }
    return map[status] || 'secondary'
}
</script>

<template>
    <div>
        <div class="d-flex align-end justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    {{ contract.subject || 'View Contract' }}
                </h2>
                <div class="d-flex align-center gap-2">
                    <RouterLink to="/contracts" class="text-primary text-decoration-none font-weight-medium">
                        Contracts
                    </RouterLink>
                    <span class="text-medium-emphasis">/</span>
                    <span class="text-medium-emphasis">{{ contract.subject }}</span>
                </div>
            </div>
            <div class="d-flex gap-3">
                <VBtn variant="tonal" color="secondary" prepend-icon="tabler-arrow-left" to="/contracts">
                    Back
                </VBtn>
                <VBtn color="warning" prepend-icon="tabler-edit" :to="`/contracts/${contractId}/edit`">
                    Edit Contract
                </VBtn>
            </div>
        </div>

        <VRow v-if="loading" justify="center" class="mt-10">
            <VProgressCircular indeterminate color="primary" />
        </VRow>

        <VRow v-else>
            <VCol cols="12" md="8">
                <!-- Main Details -->
                <VCard class="mb-6">
                    <VCardTitle class="px-6 py-4 border-b d-flex justify-space-between align-center">
                        Contract Details
                        <VChip :color="getStatusColor(contract.edit_status)" size="small"
                            class="text-capitalize font-weight-bold">
                            {{ contract.edit_status }}
                        </VChip>
                    </VCardTitle>
                    <VCardText class="pa-6">
                        <VRow>
                            <VCol cols="12" sm="6">
                                <div class="text-caption text-medium-emphasis mb-1">Customer</div>
                                <div class="text-body-1 font-weight-medium">{{ contract.customer_name }}</div>
                            </VCol>
                            <VCol cols="12" sm="6">
                                <div class="text-caption text-medium-emphasis mb-1">Contract Type</div>
                                <div class="text-body-1 font-weight-medium">{{ contract.type_name }}</div>
                            </VCol>
                            <VCol cols="12" sm="6">
                                <div class="text-caption text-medium-emphasis mb-1">Value</div>
                                <div class="text-body-1 font-weight-medium">₱{{
                                    Number(contract.value).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                                </div>
                            </VCol>
                            <VCol cols="12" sm="6">
                                <div class="text-caption text-medium-emphasis mb-1">Duration</div>
                                <div class="text-body-1 font-weight-medium">{{ contract.start_date }} to {{
                                    contract.end_date }}</div>
                            </VCol>
                            <VCol cols="12">
                                <VDivider class="my-4" />
                            </VCol>
                            <VCol cols="12">
                                <div class="text-caption text-medium-emphasis mb-1">Description</div>
                                <div class="text-body-1">{{ contract.description || 'No description provided.' }}</div>
                            </VCol>
                        </VRow>
                    </VCardText>
                </VCard>
            </VCol>

            <VCol cols="12" md="4">
                <!-- Meta Info -->
                <VCard class="mb-6">
                    <VCardTitle class="px-6 py-4 border-b">
                        Additional Info
                    </VCardTitle>
                    <VCardText class="pa-6">
                        <div class="mb-4">
                            <div class="text-caption text-medium-emphasis mb-1">Created At</div>
                            <div class="text-body-2">{{ new Date(contract.created_at).toLocaleString() }}</div>
                        </div>
                        <div>
                            <div class="text-caption text-medium-emphasis mb-1">Private Notes</div>
                            <div class="text-body-2 bg-var-theme-background pa-3 rounded">
                                {{ contract.notes || 'No private notes.' }}
                            </div>
                        </div>
                    </VCardText>
                </VCard>
            </VCol>
        </VRow>
    </div>
</template>
