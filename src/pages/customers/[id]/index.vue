<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

definePage({
    meta: {
        layout: 'default',
        title: 'Customer Details',
    },
})

const customer = ref<any>(null)
const loading = ref(true)

const fetchCustomer = async (id: string) => {
    loading.value = true
    try {
        // Mock data
        setTimeout(() => {
            customer.value = {
                id: Number(id),
                name: 'Wayne Enterprises',
                email: 'billing@wayne.com',
                phone: '+1 555-0100',
                website: 'https://wayneenterprises.com',
                billing_address: '1007 Mountain Drive, Gotham City',
                currency: 'PHP',
                status: 'active',
                created_at: '2024-01-15'
            }
            loading.value = false
        }, 500)
    } catch (error) {
        console.error('Error fetching customer:', error)
        loading.value = false
    }
}

onMounted(() => {
    if (route.params.id) {
        fetchCustomer(route.params.id as string)
    }
})
</script>

<template>
    <div>
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">Customer Details</h2>
                <p class="text-body-2 text-medium-emphasis">View information for customer profile</p>
            </div>
            <div class="d-flex gap-4">
                <VBtn variant="tonal" color="secondary" to="/customers">Back</VBtn>
                <VBtn color="primary" prepend-icon="tabler-edit" :to="`/customers/${route.params.id}/edit`">
                    Edit Customer
                </VBtn>
            </div>
        </div>

        <VCard v-if="loading" class="pa-6 text-center">
            <VProgressCircular indeterminate color="primary" />
        </VCard>

        <VRow v-else-if="customer">
            <VCol cols="12" md="4">
                <VCard class="h-100">
                    <VCardText class="d-flex flex-column align-center text-center">
                        <VAvatar size="100" color="primary" variant="tonal" class="mb-4">
                            <span class="text-h3">{{ customer.name.charAt(0) }}</span>
                        </VAvatar>
                        <h6 class="text-h6 font-weight-bold">{{ customer.name }}</h6>
                        <VChip :color="customer.status === 'active' ? 'success' : 'secondary'" size="small"
                            class="mt-2 text-capitalize">
                            {{ customer.status }}
                        </VChip>
                    </VCardText>
                    <VDivider />
                    <VCardText>
                        <div class="mb-4">
                            <div class="text-caption text-medium-emphasis mb-1">Email</div>
                            <div class="text-body-1">{{ customer.email || 'N/A' }}</div>
                        </div>
                        <div class="mb-4">
                            <div class="text-caption text-medium-emphasis mb-1">Phone</div>
                            <div class="text-body-1">{{ customer.phone || 'N/A' }}</div>
                        </div>
                        <div class="mb-4">
                            <div class="text-caption text-medium-emphasis mb-1">Website</div>
                            <div class="text-body-1">{{ customer.website || 'N/A' }}</div>
                        </div>
                        <div>
                            <div class="text-caption text-medium-emphasis mb-1">Currency</div>
                            <div class="text-body-1">{{ customer.currency }}</div>
                        </div>
                    </VCardText>
                </VCard>
            </VCol>

            <VCol cols="12" md="8">
                <VCard title="Address Information" class="mb-6">
                    <VCardText>
                        <VRow>
                            <VCol cols="12" sm="6">
                                <div class="text-caption text-medium-emphasis mb-1">Billing Address</div>
                                <div class="text-body-1">{{ customer.billing_address || 'No billing address provided' }}
                                </div>
                            </VCol>
                            <VCol cols="12" sm="6">
                                <div class="text-caption text-medium-emphasis mb-1">Shipping Address</div>
                                <div class="text-body-1">{{ customer.shipping_address || 'Same as billing address' }}
                                </div>
                            </VCol>
                        </VRow>
                    </VCardText>
                </VCard>

                <VCard title="Recent Transactions">
                    <VCardText class="text-center pa-6 text-medium-emphasis">
                        No recent transactions found for this customer.
                    </VCardText>
                </VCard>
            </VCol>
        </VRow>
    </div>
</template>
