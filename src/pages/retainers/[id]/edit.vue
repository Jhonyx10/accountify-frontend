<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

definePage({
    meta: {
        layout: 'default',
        title: 'Edit Retainer',
    },
})

const router = useRouter()
const route = useRoute()

const form = ref({
    customer_id: null as number | null,
    issue_date: '',
    status: 'Draft',
    notes: '',
})

interface LineItem {
    id: number
    description: string
    price: number
    tax_rate: number
}

const items = ref<LineItem[]>([])
const loadingForm = ref(true)
const loadingSubmit = ref(false)
const formRef = ref()

const rules = {
    required: (value: any) => !!value || 'Required.',
}

// Mock Select Options
const customers = ref([
    { title: 'John Doe', value: 1 },
    { title: 'Tech Hardware Co', value: 2 },
    { title: 'ABC Supplies', value: 3 },
])

const taxes = ref([
    { title: 'No Tax (0%)', value: 0 },
    { title: 'VAT (20%)', value: 20 },
    { title: 'Sales Tax (5%)', value: 5 },
])

const statuses = ['Draft', 'Sent', 'Accepted', 'Declined']

const fetchRetainerData = async () => {
    try {
        loadingForm.value = true
        const retainerId = route.params.id

        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data population
        form.value = {
            customer_id: 1, // John Doe
            issue_date: '2024-03-01',
            status: 'Accepted',
            notes: 'Initial retainer for Q2 marketing engagement.',
        }

        items.value = [
            { id: Date.now() + 1, description: 'Marketing Retainer Fee', price: 5000, tax_rate: 5 },
        ]

    } catch (error) {
        console.error('Error fetching retainer data:', error)
    } finally {
        loadingForm.value = false
    }
}

// Add/Remove Item
const addItem = () => {
    items.value.push({
        id: Date.now(),
        description: '',
        price: 0,
        tax_rate: 0,
    })
}

const removeItem = (index: number) => {
    if (items.value.length > 1) {
        items.value.splice(index, 1)
    }
}

// Calculations
const subtotal = computed(() => {
    return items.value.reduce((acc, item) => acc + item.price, 0)
})

const totalTax = computed(() => {
    return items.value.reduce((acc, item) => {
        return acc + (item.price * (item.tax_rate / 100))
    }, 0)
})

const grandTotal = computed(() => {
    return subtotal.value + totalTax.value
})

const submitForm = async () => {
    const { valid } = await formRef.value.validate()

    if (valid) {
        if (items.value.some(i => !i.description || i.price <= 0)) {
            alert('Please ensure all line items have a description and valid price.')
            return
        }

        loadingSubmit.value = true
        try {
            const payload = {
                ...form.value,
                items: items.value,
                subtotal: subtotal.value,
                total_tax: totalTax.value,
                grand_total: grandTotal.value
            }

            // TODO: Replace with actual API call
            console.log('Submitting updated retainer:', payload)

            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 500))

            router.push(`/retainers/${route.params.id}`)
        } catch (error) {
            console.error('Error updating retainer:', error)
        } finally {
            loadingSubmit.value = false
        }
    }
}

onMounted(() => {
    fetchRetainerData()
})
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Edit Retainer
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Modify retainer agreement details and amounts
                </p>
            </div>
            <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/retainers">
                Back
            </VBtn>
        </div>

        <!-- Skeleton -->
        <VRow v-if="loadingForm">
            <VCol cols="12" class="text-center">
                <VProgressCircular indeterminate color="primary" />
            </VCol>
        </VRow>

        <VForm v-else ref="formRef" @submit.prevent="submitForm">
            <VRow>
                <!-- Top Section -->
                <VCol cols="12">
                    <VCard title="Retainer Details">
                        <VCardText>
                            <VRow>
                                <VCol cols="12" md="4">
                                    <VSelect v-model="form.customer_id" :items="customers" label="Customer"
                                        placeholder="Select Customer" :rules="[rules.required]" required />
                                </VCol>
                                <VCol cols="12" md="4">
                                    <VSelect v-model="form.status" :items="statuses" label="Status"
                                        :rules="[rules.required]" required />
                                </VCol>
                                <VCol cols="12" md="4">
                                    <AppDateTimePicker v-model="form.issue_date" label="Issue Date" 
                                        :rules="[rules.required]" required />
                                </VCol>
                            </VRow>
                        </VCardText>
                    </VCard>
                </VCol>

                <!-- Line Items Section -->
                <VCol cols="12">
                    <VCard title="Retainer Items">
                        <VCardText>
                            <div v-for="(item, index) in items" :key="item.id"
                                class="d-flex flex-column mb-4 border rounded pa-4 bg-var-theme-background">
                                <div class="d-flex justify-space-between align-center mb-3">
                                    <span class="text-subtitle-1 font-weight-bold">Item #{{ index + 1 }}</span>
                                    <VBtn icon="tabler-trash" variant="text" color="error" size="small"
                                        @click="removeItem(index)" :disabled="items.length === 1" />
                                </div>

                                <VRow>
                                    <VCol cols="12" md="4">
                                        <VTextField v-model="item.description" label="Description"
                                            :rules="[rules.required]" />
                                    </VCol>

                                    <VCol cols="12" md="3">
                                        <VTextField v-model.number="item.price" label="Amount" type="number" prefix="₱"
                                            min="0.01" step="0.01" />
                                    </VCol>

                                    <VCol cols="12" md="3">
                                        <VSelect v-model="item.tax_rate" :items="taxes" label="Tax" />
                                    </VCol>

                                    <VCol cols="12" md="2" class="d-flex align-center justify-end">
                                        <span class="text-h6 font-weight-bold">
                                            ₱{{ (item.price * (1 + (item.tax_rate / 100))).toFixed(2) }}
                                        </span>
                                    </VCol>
                                </VRow>
                            </div>

                            <VBtn color="primary" variant="tonal" prepend-icon="tabler-plus" @click="addItem"
                                class="mt-2">
                                Add Row
                            </VBtn>
                        </VCardText>
                    </VCard>
                </VCol>

                <!-- Calculations & Notes -->
                <VCol cols="12" md="6">
                    <VCard title="Additional Notes" class="h-100">
                        <VCardText>
                            <VTextarea v-model="form.notes"
                                placeholder="Notes or terms and conditions for this retainer..." rows="5"
                                hide-details />
                        </VCardText>
                    </VCard>
                </VCol>

                <VCol cols="12" md="6">
                    <VCard class="h-100">
                        <VCardText class="pa-6">
                            <div class="d-flex justify-space-between mb-4">
                                <span class="text-body-1 font-weight-medium">Subtotal</span>
                                <span class="text-body-1 font-weight-bold">₱{{ subtotal.toFixed(2) }}</span>
                            </div>
                            <div class="d-flex justify-space-between mb-4 text-medium-emphasis">
                                <span class="text-body-2">Estimated Tax</span>
                                <span class="text-body-2">₱{{ totalTax.toFixed(2) }}</span>
                            </div>
                            <VDivider class="my-4" />
                            <div class="d-flex justify-space-between align-center">
                                <span class="text-h6 font-weight-bold">Grand Total</span>
                                <span class="text-h4 font-weight-bold text-primary">₱{{ grandTotal.toFixed(2) }}</span>
                            </div>
                        </VCardText>
                    </VCard>
                </VCol>

                <!-- Submit Button -->
                <VCol cols="12" class="d-flex gap-4 mt-6">
                    <VBtn type="submit" color="primary" size="large" :loading="loadingSubmit">
                        Update Retainer
                    </VBtn>
                    <VBtn color="secondary" variant="tonal" size="large" :to="`/retainers/${route.params.id}`">
                        Cancel
                    </VBtn>
                </VCol>
            </VRow>
        </VForm>
    </div>
</template>
