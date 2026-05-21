<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'
import { useSnackbar } from '@/composables/useSnackbar'

const { showSnackbar } = useSnackbar()

definePage({
    meta: {
        layout: 'default',
        title: 'Edit Invoice',
    },
})

const route = useRoute()
const router = useRouter()
const invoiceId = route.params.id

const form = ref({
    customer_id: null as number | null,
    category_id: null as number | null,
    issue_date: '',
    due_date: '',
    notes: '',
    status: 0,
})

const loadingData = ref(true)
const loading = ref(false)
const formRef = ref()

const rules = {
    required: (value: any) => !!value || 'Required.',
}

const categories = ref<{ value: number; title: string }[]>([])
const taxes = [
    { title: 'No Tax (0%)', rate: 0 },
    { title: 'VAT (12%)', rate: 12 },
]
const statuses = [
    { title: 'Draft', value: 0 },
    { title: 'Sent', value: 1 },
]

// Invoice items
const items = ref<any[]>([])

const customers = ref<{ value: number; title: string }[]>([])
const products = ref<{ value: number; title: string; price: number }[]>([])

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

const subtotal = subTotal

const updateItemPrice = (index: number) => {
    const selectedProduct = products.value.find(p => p.value === items.value[index].product_id)
    if (selectedProduct) {
        items.value[index].price = selectedProduct.price
        updateItemTotal(index)
    }
}

const updateItemTotal = (index: number) => {
    const item = items.value[index]
    item.total = item.quantity * item.price
}

const addItem = () => {
    items.value.push({
        id: Date.now(),
        product_id: null,
        description: '',
        quantity: 1,
        price: 0,
        tax_rate: 0,
        total: 0,
    })
}

const removeItem = (index: number) => {
    if (items.value.length > 1)
        items.value.splice(index, 1)
}

const fetchData = async () => {
    try {
        loadingData.value = true
        const [customersData, productsData, categoriesData, invoiceData] = await Promise.all([
            $api('/customers?per_page=100'),
            $api('/products?per_page=100'),
            $api('/categories?per_page=100'),
            $api(`/invoices/${invoiceId}`),
        ])

        // Set master data
        customers.value = (customersData.data || []).map((c: any) => ({
            value: c.id,
            title: c.name,
        }))

        products.value = (productsData.data || []).map((p: any) => ({
            value: p.id,
            title: p.name,
            price: Number(p.sale_price) || 0,
        }))

        categories.value = (categoriesData.data || [])
            .filter((c: any) => c.type?.toLowerCase() === 'income')
            .map((c: any) => ({
                value: c.id,
                title: c.name,
            }))

        // Load invoice data
        const inv = invoiceData.data
        form.value = {
            customer_id: inv.customer_id,
            category_id: inv.category_id,
            issue_date: inv.issue_date,
            due_date: inv.due_date,
            notes: inv.notes || '',
            status: Number(inv.status),
        }

        if (inv.products && inv.products.length > 0) {
            items.value = inv.products.map((item: any) => ({
                id: item.id,
                product_id: item.product_id,
                description: item.description || '',
                quantity: item.quantity,
                price: item.price,
                tax_rate: Number(item.tax) || 0,
                total: item.quantity * item.price,
            }))
        }
        else {
            addItem()
        }
    }
    catch (error) {
        console.error('Error fetching data:', error)
        showSnackbar('Failed to load invoice data', 'error')
    }
    finally {
        loadingData.value = false
    }
}

const onProductChange = (item: any) => {
    const selectedProduct = products.value.find(p => p.value === item.product_id)
    if (selectedProduct) {
        item.price = selectedProduct.price
        item.description = selectedProduct.title
    }
}

const onTaxChange = (item: any, rate: number) => {
    item.tax_rate = rate
}

onMounted(() => {
    fetchData()
})

const submitForm = async () => {
    const { valid } = await formRef.value.validate()
    if (!valid) return

    try {
        loading.value = true
        const payload = {
            customer_id: form.value.customer_id,
            issue_date: form.value.issue_date,
            due_date: form.value.due_date,
            category_id: form.value.category_id || 1,
            status: form.value.status,
            items: items.value.map(i => ({
                item: i.product_id,
                quantity: i.quantity,
                price: i.price,
                discount: 0,
                tax: i.tax_rate,
                description: i.description || '',
            })),
            notes: form.value.notes,
        }

        await $api(`/invoices/${invoiceId}`, {
            method: 'PUT',
            body: payload,
        })

        showSnackbar('Invoice updated successfully!')


        setTimeout(() => {
            router.push('/invoices')
        }, 1500)
    }
    catch (error) {
        console.error('Error saving invoice:', error)
        showSnackbar('Failed to update invoice', 'error')

    }
    finally {
        loading.value = false
    }
}


</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Edit Invoice
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Modify existing invoice details
                </p>
            </div>
            <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/invoices">
                Back
            </VBtn>
        </div>

        <!-- Loading State -->
        <VRow v-if="loadingData">
            <VCol cols="12" class="text-center py-12">
                <VProgressCircular indeterminate color="primary" />
                <p class="mt-4 text-medium-emphasis">
                    Loading invoice data...
                </p>
            </VCol>
        </VRow>

        <VForm v-else ref="formRef" @submit.prevent="submitForm">
            <VRow>
                <!-- Top Section: Customer & Dates -->
                <VCol cols="12">
                    <VCard title="Invoice Details">
                        <VCardText>
                            <VRow>
                                <VCol cols="12" md="6">
                                    <VSelect v-model="form.customer_id" :items="customers" label="Customer"
                                        placeholder="Select Customer" :rules="[rules.required]" required />
                                </VCol>
                                <VCol cols="12" md="6">
                                    <VSelect v-model="form.category_id" :items="categories" label="Category (Optional)"
                                        placeholder="Select Category" />
                                </VCol>

                                <VCol cols="12" md="4">
                                    <AppDateTimePicker v-model="form.issue_date" label="Issue Date"
                                        :rules="[rules.required]" required />
                                </VCol>
                                <VCol cols="12" md="4">
                                    <AppDateTimePicker v-model="form.due_date" label="Due Date"
                                        :rules="[rules.required]" required />
                                </VCol>
                                <VCol cols="12" md="4">
                                    <VSelect v-model="form.status" :items="statuses" item-title="title"
                                        item-value="value" label="Status" :rules="[rules.required]" required />
                                </VCol>
                            </VRow>
                        </VCardText>
                    </VCard>
                </VCol>

                <!-- Line Items Section -->
                <VCol cols="12">
                    <VCard title="Products & Services">
                        <VCardText>
                            <div v-for="(item, index) in items" :key="item.id"
                                class="d-flex flex-column mb-4 border rounded pa-4 bg-var-theme-background">
                                <div class="d-flex justify-space-between align-center mb-3">
                                    <span class="text-subtitle-1 font-weight-bold">Item #{{ index + 1 }}</span>
                                    <VBtn icon="tabler-trash" variant="text" color="error" size="small"
                                        :disabled="items.length === 1" @click="removeItem(index)" />
                                </div>

                                <VRow>
                                    <VCol cols="12" md="4">
                                        <VSelect v-model="item.product_id" :items="products" label="Product/Service"
                                            @update:model-value="onProductChange(item)" />
                                    </VCol>

                                    <VCol cols="12" md="4">
                                        <VTextField v-model="item.description" label="Description" />
                                    </VCol>

                                    <VCol cols="12" md="2">
                                        <VTextField v-model.number="item.quantity" label="Qty" type="number" min="1" />
                                    </VCol>

                                    <VCol cols="12" md="2">
                                        <VTextField v-model.number="item.price" label="Price" type="number"
                                            prefix="₱" />
                                    </VCol>

                                    <VCol cols="12" md="4">
                                        <VSelect :model-value="item.tax_rate" :items="taxes" item-title="title"
                                            item-value="rate" label="Tax"
                                            @update:model-value="onTaxChange(item, $event)" />
                                    </VCol>

                                    <VCol cols="12" md="8" class="d-flex align-center justify-end">
                                        <span class="text-h6 font-weight-bold">
                                            Line Total: ₱{{ ((item.quantity * item.price) * (1 + (item.tax_rate /
                                                100))).toFixed(2) }}
                                        </span>
                                    </VCol>
                                </VRow>
                            </div>

                            <VBtn color="primary" variant="tonal" prepend-icon="tabler-plus" class="mt-2"
                                @click="addItem">
                                Add Another Item
                            </VBtn>
                        </VCardText>
                    </VCard>
                </VCol>

                <!-- Calculations & Notes -->
                <VCol cols="12" md="6">
                    <VCard title="Additional Notes" class="h-100">
                        <VCardText>
                            <VTextarea v-model="form.notes"
                                placeholder="Notes or terms and conditions for this invoice..." rows="5" hide-details />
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
                    <VBtn type="submit" color="primary" size="large" :loading="loading">
                        Update Invoice
                    </VBtn>
                    <VBtn color="secondary" variant="tonal" size="large" to="/invoices">
                        Cancel
                    </VBtn>
                </VCol>
            </VRow>
        </VForm>


    </div>
</template>
