<script setup lang="ts">
import { $api } from '@/utils/api'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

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
  <VForm @submit.prevent="saveInvoice">
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Create Invoice
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Generate an invoice and choose a customer
        </p>
      </div>
      <div class="d-flex gap-4">
        <VBtn
          variant="tonal"
          color="secondary"
          to="/invoices"
        >
          Cancel
        </VBtn>
        <VBtn
          color="primary"
          type="submit"
        >
          Save & Send
        </VBtn>
      </div>
    </div>

    <VRow>
      <VCol
        cols="12"
        md="8"
      >
        <!-- Billing Details -->
        <VCard
          title="Billing Details"
          class="mb-6"
        >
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
                  placeholder="Select a customer"
                  required
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VSelect
                  v-model="form.status"
                  :items="['draft', 'sent', 'paid']"
                  label="Status"
                  required
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <AppDateTimePicker
                  v-model="form.issue_date"
                  label="Issue Date"
                  required
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <AppDateTimePicker
                  v-model="form.due_date"
                  label="Due Date"
                  required
                />
              </VCol>
            </VRow>
          </VCardText>
        </VCard>

        <!-- Product Details -->
        <VCard title="Product Details">
          <VCardText>
            <div
              v-for="(item, index) in items"
              :key="item.id"
              class="d-flex gap-4 align-start mb-4 bg-var-theme-background pa-4 rounded"
            >
              <VRow>
                <VCol
                  cols="12"
                  md="4"
                >
                  <VSelect
                    v-model="item.product_id"
                    :items="products"
                    label="Item"
                    placeholder="Select a product"
                    @update:model-value="updateItemPrice(index)"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="2"
                >
                  <VTextField
                    v-model.number="item.quantity"
                    type="number"
                    label="Qty"
                    min="1"
                    @input="updateItemTotal(index)"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <VTextField
                    v-model.number="item.price"
                    type="number"
                    label="Price"
                    prefix="₱"
                    @input="updateItemTotal(index)"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="2"
                >
                  <div class="text-caption mt-2">
                    Total Amount
                  </div>
                  <div class="text-body-1 font-weight-bold">
                    ₱{{ item.total.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </div>
                </VCol>
                <VCol
                  cols="12"
                  md="1"
                  class="d-flex justify-end pt-4"
                >
                  <IconBtn
                    color="error"
                    :disabled="items.length === 1"
                    @click="removeLineItem(index)"
                  >
                    <VIcon icon="tabler-trash" />
                  </IconBtn>
                </VCol>
              </VRow>
            </div>
            <VBtn
              color="primary"
              variant="tonal"
              prepend-icon="tabler-plus"
              class="mt-4"
              @click="addLineItem"
            >
              Add Item
            </VBtn>
          </VCardText>
        </VCard>
      </VCol>

      <VCol
        cols="12"
        md="4"
      >
        <!-- Summary Box -->
        <VCard title="Summary">
          <VCardText>
            <div class="d-flex justify-space-between mb-2">
              <span class="text-medium-emphasis">Subtotal</span>
              <span class="font-weight-medium">₱{{ subTotal.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</span>
            </div>
            <div class="d-flex justify-space-between mb-4">
              <span class="text-medium-emphasis">Tax</span>
              <span class="font-weight-medium">₱{{ totalTax.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</span>
            </div>
            <VDivider class="mb-4" />
            <div class="d-flex justify-space-between align-center mb-6">
              <span class="text-h6 font-weight-bold">Total</span>
              <span class="text-h6 font-weight-bold text-primary">₱{{ grandTotal.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</span>
            </div>
          </VCardText>
        </VCard>

        <!-- Internal Notes -->
        <VCard
          title="Internal Notes"
          class="mt-6"
        >
          <VCardText>
            <VTextarea
              v-model="form.notes"
              label="Additional Notes (Optional)"
              placeholder="These won't be shown to the customer"
              rows="3"
            />
          </VCardText>
        </VCard>
      </VCol>
    </VRow>
  </VForm>
</template>
