<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

definePage({
    meta: {
        layout: 'default',
        title: 'Add Stock',
    },
})

const router = useRouter()
const route = useRoute()

const form = ref({
    product_id: null as number | null,
    quantity: 1,
    reason: 'Restock',
    notes: '',
})

const loadingForm = ref(false)
const loadingSubmit = ref(false)
const formRef = ref()

const rules = {
    required: (value: any) => !!value || 'Required.',
    nonzero: (value: number) => value !== 0 || 'Must not be zero.',
}

// Mock Options
const products = ref([
    { title: 'Office Chair (FURN-CHR-01)', value: 1, current_stock: 45 },
    { title: 'Laptop PRO 15" (HW-LAP-15)', value: 2, current_stock: 8 },
    { title: 'Wireless Mouse (HW-MOU-01)', value: 3, current_stock: 120 },
    { title: 'Standing Desk (FURN-DSK-02)', value: 4, current_stock: 0 },
])

const reasons = [
    'Restock',
    'Initial Inventory',
    'Correction (Found)',
    'Correction (Lost/Damaged)',
    'Customer Return'
]

const preselectProduct = () => {
    if (route.query.product_id) {
        const id = Number(route.query.product_id)
        if (products.value.find(p => p.value === id)) {
            form.value.product_id = id
        }
    }
}

onMounted(() => {
    preselectProduct()
})

const submitForm = async () => {
    const { valid } = await formRef.value.validate()

    if (valid) {
        loadingSubmit.value = true
        try {
            const payload = { ...form.value }

            // TODO: Replace with actual API call
            console.log('Submitting stock adjustment:', payload)

            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 500))

            router.push('/product-stock')
        } catch (error) {
            console.error('Error adjusting stock:', error)
        } finally {
            loadingSubmit.value = false
        }
    }
}
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Add Stock
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Manually adjust inventory levels
                </p>
            </div>
            <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/product-stock">
                Back
            </VBtn>
        </div>

        <!-- Form -->
        <VRow justify="center">
            <VCol cols="12" md="8" lg="6">
                <VCard>
                    <VCardText class="pa-6">
                        <VForm ref="formRef" @submit.prevent="submitForm">
                            <VRow>
                                <VCol cols="12">
                                    <VSelect v-model="form.product_id" :items="products" label="Select Product"
                                        placeholder="Choose a product to adjust" :rules="[rules.required]" required />
                                    <!-- Hint showing current stock if product selected -->
                                    <div v-if="form.product_id"
                                        class="text-caption mt-1 d-flex align-center gap-1 text-medium-emphasis">
                                        <VIcon icon="tabler-box" size="14" />
                                        Current Stock: <strong>{{products.find(p => p.value ===
                                            form.product_id)?.current_stock}}</strong>
                                    </div>
                                </VCol>

                                <VCol cols="12">
                                    <VTextField v-model.number="form.quantity" label="Quantity to Add/Remove"
                                        type="number" :rules="[rules.required, rules.nonzero]" required
                                        hint="Use a negative number to reduce stock (e.g., -5 for damaged goods)."
                                        persistent-hint />
                                </VCol>

                                <VCol cols="12">
                                    <VSelect v-model="form.reason" :items="reasons" label="Reason for Adjustment"
                                        :rules="[rules.required]" required />
                                </VCol>

                                <VCol cols="12">
                                    <VTextarea v-model="form.notes" label="Additional Notes" rows="3"
                                        placeholder="Optional details about this adjustment..." />
                                </VCol>

                                <VCol cols="12" class="mt-4">
                                    <VBtn type="submit" color="primary" block size="large" :loading="loadingSubmit">
                                        Confirm Adjustment
                                    </VBtn>
                                </VCol>
                            </VRow>
                        </VForm>
                    </VCardText>
                </VCard>
            </VCol>
        </VRow>
    </div>
</template>
