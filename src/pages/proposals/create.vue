<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { $api } from '@/utils/api'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'
import { useSnackbar } from '@/composables/useSnackbar'

definePage({
  meta: {
    layout: 'default',
    title: 'Create Proposal',
  },
})

const router = useRouter()
const { showSnackbar } = useSnackbar()

const form = ref({
  customer_id: null as number | null,
  issue_date: new Date().toISOString().split('T')[0],
  due_date: '',
  send_date: '',
  category_id: null as number | null,
  status: 0,
  notes: '',
})

interface LineItem {
  id: number
  product_id: number | null
  description: string
  quantity: number
  price: number
  tax_rate: number
}

const items = ref<LineItem[]>([
  { id: Date.now(), product_id: null, description: '', quantity: 1, price: 0, tax_rate: 0 },
])

const loading = ref(false)
const loadingData = ref(true)
const formRef = ref()

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showMessage = (message: string) => {
  messageContent.value = message
  isMessageDialogVisible.value = true
}

const rules = {
  required: (value: any) => !!value || value === 0 || 'Required.',
}

// API Data Refs
const customers = ref<{ title: string; value: number }[]>([])
const products = ref<{ title: string; value: number; price: number }[]>([])
const categories = ref<{ title: string; value: number }[]>([])
const taxes = ref<{ title: string; value: number; rate: number }[]>([])

const statuses = [
  { title: 'Draft', value: 0 },
  { title: 'Sent', value: 1 },
  { title: 'Accepted', value: 2 },
  { title: 'Declined', value: 3 },
]

const fetchReferenceData = async () => {
  try {
    const [custRes, prodRes, catRes, taxRes] = await Promise.all([
      useApi('/customers?per_page=999').get().json(),
      useApi('/products?per_page=999').get().json(),
      useApi('/categories?per_page=999').get().json(),
      useApi('/taxes?per_page=999').get().json(),
    ])

    if (custRes.data.value?.data) {
      customers.value = custRes.data.value.data.map((c: any) => ({
        title: c.name,
        value: c.id,
      }))
    }

    if (prodRes.data.value?.data) {
      products.value = prodRes.data.value.data.map((p: any) => ({
        title: p.name,
        value: p.id,
        price: Number.parseFloat(p.sale_price || 0),
      }))
    }

    if (catRes.data.value?.data) {
      categories.value = catRes.data.value.data.map((c: any) => ({
        title: c.name,
        value: c.id,
      }))
    }

    if (taxRes.data.value?.data) {
      taxes.value = taxRes.data.value.data.map((t: any) => ({
        title: `${t.name} (${t.rate}%)`,
        value: t.id,
        rate: Number.parseFloat(t.rate),
      }))
    }
  }
  catch (err) {
    console.error('Error fetching reference data:', err)
  }
  finally {
    loadingData.value = false
  }
}

onMounted(() => {
  fetchReferenceData()
})

const addItem = () => {
  items.value.push({
    id: Date.now(),
    product_id: null,
    description: '',
    quantity: 1,
    price: 0,
    tax_rate: 0,
  })
}

const removeItem = (index: number) => {
  if (items.value.length > 1)
    items.value.splice(index, 1)
}

const onProductChange = (item: LineItem) => {
  const product = products.value.find(p => p.value === item.product_id)
  if (product) {
    item.price = product.price
    item.description = product.title
  }
}

const onTaxChange = (item: LineItem, taxRate: number) => {
  item.tax_rate = taxRate
}

const subtotal = computed(() => {
  return items.value.reduce((acc, item) => acc + (item.quantity * item.price), 0)
})

const totalTax = computed(() => {
  return items.value.reduce((acc, item) => {
    const itemTotal = item.quantity * item.price

    return acc + (itemTotal * (item.tax_rate / 100))
  }, 0)
})

const grandTotal = computed(() => {
  return subtotal.value + totalTax.value
})

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    if (items.value.some(i => !i.product_id || i.quantity <= 0)) {
      showMessage('Please ensure all line items have a product and valid quantity selected.')

      return
    }

    loading.value = true
    try {
      const payload = {
          customer_id: form.value.customer_id,
          issue_date: form.value.issue_date,
          due_date: form.value.due_date,   // Added to satisfy any due_date checks
          send_date: form.value.send_date, // Fixed mapping
          category_id: form.value.category_id || 1,
          status: form.value.status,
          notes: form.value.notes,
          items: items.value.map(i => ({
            product_id: i.product_id,      // FIXED: Changed from 'item' to 'product_id'
            quantity: i.quantity,
            price: i.price,
            discount: 0,
            tax: i.tax_rate,
            description: i.description || '',
          })),
        }

      await $api('/proposals', {
        method: 'POST',
        body: payload,
      })

      showSnackbar('Proposal created successfully')
      router.push('/proposals')
    }
    catch (error) {
      console.error('Error creating proposal:', error)
    }
    finally {
      loading.value = false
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
          Create Proposal
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Generate an estimate for products or services
        </p>
      </div>
      <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/proposals">
        Back
      </VBtn>
    </div>

    <!-- Loading State -->
    <VRow v-if="loadingData">
      <VCol cols="12" class="text-center py-12">
        <VProgressCircular indeterminate color="primary" />
        <p class="mt-4 text-medium-emphasis">
          Loading form data...
        </p>
      </VCol>
    </VRow>

    <VForm v-else ref="formRef" @submit.prevent="submitForm">
      <VRow>
        <!-- Top Section: Customer & Dates -->
        <VCol cols="12">
          <VCard title="Proposal Details">
            <VCardText>
              <VRow>
                <VCol cols="12" md="6">
                  <VSelect v-model="form.customer_id" :items="customers" label="Customer" placeholder="Select Customer"
                    :rules="[rules.required]" required />
                </VCol>
                <VCol cols="12" md="6">
                  <VSelect v-model="form.category_id" :items="categories" label="Category" placeholder="Select Category"
                    :rules="[rules.required]" required />
                </VCol>

                <VCol cols="12" md="4">
                  <AppDateTimePicker v-model="form.issue_date" label="Issue Date" :rules="[rules.required]" required />
                </VCol>
                <VCol cols="12" md="4">
                  <AppDateTimePicker v-model="form.due_date" label="Valid Until" :rules="[rules.required]" required />
                </VCol>
                <VCol cols="12" md="4">
                  <VSelect v-model="form.status" :items="statuses" item-title="title" item-value="value" label="Status"
                    :rules="[rules.required]" required />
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
                  <VBtn icon="tabler-trash" variant="text" color="error" size="small" :disabled="items.length === 1"
                    @click="removeItem(index)" />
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
                    <VTextField v-model.number="item.price" label="Price" type="number" prefix="₱" />
                  </VCol>

                  <VCol cols="12" md="4">
                    <VSelect v-model="item.tax_rate" :items="taxes" item-title="title" item-value="rate" label="Tax" />
                  </VCol>

                  <VCol cols="12" md="8" class="d-flex align-center justify-end">
                    <span class="text-h6 font-weight-bold">
                      Line Total: ₱{{ ((item.quantity * item.price) * (1 + (item.tax_rate / 100))).toFixed(2) }}
                    </span>
                  </VCol>
                </VRow>
              </div>

              <VBtn color="primary" variant="tonal" prepend-icon="tabler-plus" class="mt-2" @click="addItem">
                Add Another Item
              </VBtn>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Calculations & Notes -->
        <VCol cols="12" md="6">
          <VCard title="Additional Notes" class="h-100">
            <VCardText>
              <VTextarea v-model="form.notes" placeholder="Notes or terms and conditions for this proposal..." rows="5"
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
          <VBtn type="submit" color="primary" size="large" :loading="loading">
            Save Proposal
          </VBtn>
          <VBtn color="secondary" variant="tonal" size="large" to="/proposals">
            Cancel
          </VBtn>
        </VCol>
      </VRow>
    </VForm>

    <MessageDialog v-model:is-dialog-visible="isMessageDialogVisible" :message="messageContent" color="error"
      icon="tabler-alert-circle" />
      
  </div>
</template>
