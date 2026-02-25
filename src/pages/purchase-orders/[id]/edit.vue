<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

definePage({
    meta: {
        title: 'Edit Purchase Order',
        layout: 'default'
    },
})

const route = useRoute()
const router = useRouter()
const poId = route.params.id

const loading = ref(true)

// Form data state
const form = ref({
    vender_id: null as number | null,
    po_date: '',
    delivery_date: '',
    notes: '',
    status: '',
    shipping_display: 1,
    discount_apply: 0,
})

// Invoice items
const items = ref<{ id: number; product_id: number | null; description: string; quantity: number; price: number; tax_rate: number; total: number }[]>([])

// Mock vendor list
const vendors = [
    { value: 1, title: 'Acme Cloud Hosting' },
    { value: 2, title: 'LexCorp Logistics' },
    { value: 3, title: 'Central City Supplies' }
]

// Mock product list
const products = [
    { value: 1, title: 'Web Development Services', price: 1500 },
    { value: 2, title: 'Server Hosting (1 Year)', price: 200 },
    { value: 3, title: 'UI/UX Design Consultation', price: 500 },
]

const fetchPO = async () => {
    try {
        loading.value = true
        // Mock fetch
        await new Promise(resolve => setTimeout(resolve, 500))

        form.value = {
            vender_id: 1,
            po_date: '2024-03-01',
            delivery_date: '2024-03-31',
            notes: 'Please expedite delivery if possible.',
            status: 'Sent',
            shipping_display: 1,
            discount_apply: 0,
        }

        items.value = [
            { id: 1, product_id: 1, description: 'Web Development Services', quantity: 1, price: 1500, tax_rate: 0, total: 1500 },
            { id: 2, product_id: 2, description: 'Server Hosting (1 Year)', quantity: 1, price: 200, tax_rate: 0, total: 200 }
        ]
    } catch (error) {
        console.error('Error fetching PO:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchPO()
})

// Computed Subtotal & Total
const subTotal = computed(() => {
    return items.value.reduce((acc, item) => acc + (item.quantity * item.price), 0)
})

const totalTax = computed(() => {
    return items.value.reduce((acc, item) => acc + ((item.quantity * item.price) * (item.tax_rate / 100)), 0)
})

const grandTotal = computed(() => {
    return subTotal.value + totalTax.value
})

const updateItemPrice = (index: number) => {
    const selectedProduct = products.find(p => p.value === items.value[index].product_id)
    if (selectedProduct) {
        items.value[index].price = selectedProduct.price
        updateItemTotal(index)
    }
}

const updateItemTotal = (index: number) => {
    const item = items.value[index]
    item.total = item.quantity * item.price
}

const addLineItem = () => {
    items.value.push({
        id: Date.now(),
        product_id: null,
        description: '',
        quantity: 1,
        price: 0,
        tax_rate: 0,
        total: 0
    })
}

const removeLineItem = (index: number) => {
    if (items.value.length > 1) {
        items.value.splice(index, 1)
    }
}

const updatePO = async () => {
    // Mock API Call
    console.log("Updating Purchase Order...", { ...form.value, items: items.value })
    router.push(`/purchase-orders/${poId}`)
}
</script>

<template>
    <div v-if="loading" class="d-flex justify-center align-center" style="min-height: 400px;">
        <VProgressCircular indeterminate color="primary" />
    </div>

    <VForm v-else @submit.prevent="updatePO">
        <div class="d-flex align-center justify-space-between mb-6">
            <div class="d-flex align-center gap-4">
                <VBtn icon="tabler-arrow-left" variant="text" :to="`/purchase-orders/${poId}`" />
                <div>
                    <h2 class="text-h4 font-weight-bold mb-1">
                        Edit Purchase Order
                    </h2>
                    <p class="text-body-2 text-medium-emphasis">
                        Modify the details for this purchase order
                    </p>
                </div>
            </div>
            <div class="d-flex gap-4">
                <VBtn variant="tonal" color="secondary" :to="`/purchase-orders/${poId}`">
                    Cancel
                </VBtn>
                <VBtn color="primary" type="submit">
                    Update Order
                </VBtn>
            </div>
        </div>

        <VRow>
            <VCol cols="12" md="8">
                <!-- Billing Details -->
                <VCard title="Order Details" class="mb-6">
                    <VCardText>
                        <VRow>
                            <VCol cols="12" md="6">
                                <VSelect v-model="form.vender_id" :items="vendors" label="Vendor"
                                    placeholder="Select a vendor" required />
                            </VCol>

                            <VCol cols="12" md="6">
                                <VSelect v-model="form.status" :items="['Draft', 'Sent', 'Billed', 'Canceled']"
                                    label="Status" required />
                            </VCol>

                            <VCol cols="12" md="6">
                                <AppDateTimePicker v-model="form.po_date" label="Order Date" required />
                            </VCol>
                            <VCol cols="12" md="6">
                                <AppDateTimePicker v-model="form.delivery_date" label="Expected Delivery Date" />
                            </VCol>
                        </VRow>
                    </VCardText>
                </VCard>

                <!-- Product Details -->
                <VCard title="Product Details">
                    <VCardText>
                        <div v-for="(item, index) in items" :key="item.id"
                            class="d-flex gap-4 align-start mb-4 bg-var-theme-background pa-4 rounded">
                            <VRow>
                                <VCol cols="12" md="4">
                                    <VSelect v-model="item.product_id" :items="products" label="Item"
                                        placeholder="Select a product" @update:model-value="updateItemPrice(index)" />
                                </VCol>
                                <VCol cols="12" md="2">
                                    <VTextField v-model.number="item.quantity" type="number" label="Qty" min="1"
                                        @input="updateItemTotal(index)" />
                                </VCol>
                                <VCol cols="12" md="3">
                                    <VTextField v-model.number="item.price" type="number" label="Price" prefix="₱"
                                        @input="updateItemTotal(index)" />
                                </VCol>
                                <VCol cols="12" md="2">
                                    <div class="text-caption mt-2">Total Amount</div>
                                    <div class="text-body-1 font-weight-bold">
                                        ₱{{ item.total.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                                    </div>
                                </VCol>
                                <VCol cols="12" md="1" class="d-flex justify-end pt-4">
                                    <IconBtn color="error" @click="removeLineItem(index)"
                                        :disabled="items.length === 1">
                                        <VIcon icon="tabler-trash" />
                                    </IconBtn>
                                </VCol>
                            </VRow>
                        </div>
                        <VBtn color="primary" variant="tonal" prepend-icon="tabler-plus" class="mt-4"
                            @click="addLineItem">
                            Add Item
                        </VBtn>
                    </VCardText>
                </VCard>
            </VCol>

            <VCol cols="12" md="4">
                <!-- Summary Box -->
                <VCard title="Summary">
                    <VCardText>
                        <div class="d-flex justify-space-between mb-2">
                            <span class="text-medium-emphasis">Subtotal</span>
                            <span class="font-weight-medium">₱{{ subTotal.toLocaleString('en-PH', {
                                minimumFractionDigits: 2
                            }) }}</span>
                        </div>
                        <div class="d-flex justify-space-between mb-4">
                            <span class="text-medium-emphasis">Tax</span>
                            <span class="font-weight-medium">₱{{ totalTax.toLocaleString('en-PH', {
                                minimumFractionDigits: 2
                            }) }}</span>
                        </div>
                        <VDivider class="mb-4" />
                        <div class="d-flex justify-space-between align-center mb-6">
                            <span class="text-h6 font-weight-bold">Total</span>
                            <span class="text-h6 font-weight-bold text-primary">₱{{ grandTotal.toLocaleString('en-PH', {
                                minimumFractionDigits: 2
                            }) }}</span>
                        </div>
                    </VCardText>
                </VCard>

                <!-- Internal Notes -->
                <VCard title="Internal Notes" class="mt-6">
                    <VCardText>
                        <VTextarea v-model="form.notes" label="Additional Notes (Optional)"
                            placeholder="These won't be shown to the vendor" rows="3" />
                    </VCardText>
                </VCard>
            </VCol>
        </VRow>
    </VForm>
</template>
