<script setup lang="ts">
import { $api } from '@/utils/api'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useApi } from '@/composables/useApi'

definePage({
    meta: {
        layout: 'default',
        title: 'Create Invoice',
    },
})

const router = useRouter()

definePage({
    meta: {
        layout: 'default',
        title: 'Create Invoice',
    },
})

// Form data state
const form = ref({
    customer_id: null as number | null,
    issue_date: '',
    due_date: '',
    notes: '',
    status: 'draft',
})

// Invoice items
const items = ref([
    { id: 1, product_id: null as number | null, description: '', quantity: 1, price: 0, tax_rate: 0, total: 0 },
])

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

const addLineItem = () => {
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

const removeLineItem = (index: number) => {
    if (items.value.length > 1)
        items.value.splice(index, 1)
}


const fetchData = async () => {
    try {
        const [customersData, productsData] = await Promise.all([
            $api('/customers?per_page=100'),
            $api('/products?per_page=100'),
        ])

        customers.value = (customersData.data || []).map((c: any) => ({
            value: c.id,
            title: c.name,
        }))

        products.value = (productsData.data || []).map((p: any) => ({
            value: p.id,
            title: p.name,
            price: Number(p.sale_price) || 0,
        }))
    }
    catch (error) {
        console.error('Error fetching data:', error)
    }
}

onMounted(() => {
    fetchData()
})

const saveInvoice = async () => {
    try {
        const payload = {
            customer_id: form.value.customer_id,
            issue_date: form.value.issue_date,
            due_date: form.value.due_date,
            category_id: 1, // Default category
            status: form.value.status,
            items: items.value.map(i => ({
                item: i.product_id,
                quantity: i.quantity,
                price: i.price,
                discount: 0,
                tax: i.tax_rate,
                description: i.description || '',
            })),
        }

        await $api('/invoices', {
            method: 'POST',
            body: payload,
        })

        router.push('/invoices')
    }
    catch (error) {
        console.error('Error saving invoice:', error)
    }
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Create Invoice
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Generate an invoice and choose a customer
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/invoices"
      >
        Back
      </VBtn>
    </div>

    <!-- Loading State -->
    <VRow v-if="loadingData">
      <VCol
        cols="12"
        class="text-center py-12"
      >
        <VProgressCircular
          indeterminate
          color="primary"
        />
        <p class="mt-4 text-medium-emphasis">
          Loading form data...
        </p>
      </VCol>
    </VRow>

    <VForm
      v-else
      ref="formRef"
      @submit.prevent="submitForm"
    >
      <VRow>
        <!-- Top Section: Customer & Dates -->
        <VCol cols="12">
          <VCard title="Invoice Details">
            <VCardText>
              <VRow>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.customer_id"
                    :items="customers"
                    label="Customer"
                    placeholder="Select Customer"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.category_id"
                    :items="categories"
                    label="Category (Optional)"
                    placeholder="Select Category"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="4"
                >
                  <AppDateTimePicker
                    v-model="form.issue_date"
                    label="Issue Date"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="4"
                >
                  <AppDateTimePicker
                    v-model="form.due_date"
                    label="Due Date"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="4"
                >
                  <VSelect
                    v-model="form.status"
                    :items="statuses"
                    item-title="title"
                    item-value="value"
                    label="Status"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Line Items Section -->
        <VCol cols="12">
          <VCard title="Products & Services">
            <VCardText>
              <div
                v-for="(item, index) in items"
                :key="item.id"
                class="d-flex flex-column mb-4 border rounded pa-4 bg-var-theme-background"
              >
                <div class="d-flex justify-space-between align-center mb-3">
                  <span class="text-subtitle-1 font-weight-bold">Item #{{ index + 1 }}</span>
                  <VBtn
                    icon="tabler-trash"
                    variant="text"
                    color="error"
                    size="small"
                    :disabled="items.length === 1"
                    @click="removeItem(index)"
                  />
                </div>

                <VRow>
                  <VCol
                    cols="12"
                    md="4"
                  >
                    <VSelect
                      v-model="item.product_id"
                      :items="products"
                      label="Product/Service"
                      @update:model-value="onProductChange(item)"
                    />
                  </VCol>

                  <VCol
                    cols="12"
                    md="4"
                  >
                    <VTextField
                      v-model="item.description"
                      label="Description"
                    />
                  </VCol>

                  <VCol
                    cols="12"
                    md="2"
                  >
                    <VTextField
                      v-model.number="item.quantity"
                      label="Qty"
                      type="number"
                      min="1"
                    />
                  </VCol>

                  <VCol
                    cols="12"
                    md="2"
                  >
                    <VTextField
                      v-model.number="item.price"
                      label="Price"
                      type="number"
                      prefix="₱"
                    />
                  </VCol>

                  <VCol
                    cols="12"
                    md="4"
                  >
                    <VSelect
                      :model-value="item.tax_rate"
                      :items="taxes"
                      item-title="title"
                      item-value="rate"
                      label="Tax"
                      @update:model-value="onTaxChange(item, $event)"
                    />
                  </VCol>

                  <VCol
                    cols="12"
                    md="8"
                    class="d-flex align-center justify-end"
                  >
                    <span class="text-h6 font-weight-bold">
                      Line Total: ₱{{ ((item.quantity * item.price) * (1 + (item.tax_rate / 100))).toFixed(2) }}
                    </span>
                  </VCol>
                </VRow>
              </div>

              <VBtn
                color="primary"
                variant="tonal"
                prepend-icon="tabler-plus"
                class="mt-2"
                @click="addItem"
              >
                Add Another Item
              </VBtn>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Calculations & Notes -->
        <VCol
          cols="12"
          md="6"
        >
          <VCard
            title="Additional Notes"
            class="h-100"
          >
            <VCardText>
              <VTextarea
                v-model="form.notes"
                placeholder="Notes or terms and conditions for this invoice..."
                rows="5"
                hide-details
              />
            </VCardText>
          </VCard>
        </VCol>

        <VCol
          cols="12"
          md="6"
        >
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
        <VCol
          cols="12"
          class="d-flex gap-4 mt-6"
        >
          <VBtn
            type="submit"
            color="primary"
            size="large"
            :loading="loading"
          >
            Save Invoice
          </VBtn>
          <VBtn
            color="secondary"
            variant="tonal"
            size="large"
            to="/invoices"
          >
            Cancel
          </VBtn>
        </VCol>
      </VRow>
    </VForm>

    <!-- Snackbar -->
    <VSnackbar
      v-model="snackbar"
      :color="snackbarColor"
      :timeout="3000"
    >
      {{ snackbarText }}
    </VSnackbar>
  </div>
</template>
