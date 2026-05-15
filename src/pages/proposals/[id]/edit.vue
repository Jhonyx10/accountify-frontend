<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useApi } from '@/composables/useApi'

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Proposal',
  },
})

const router = useRouter()
const route = useRoute()

const form = ref({
  customer_id: null as number | null,
  issue_date: '',
  due_date: '',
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
  tax: string
  tax_rate: number
}

const items = ref<LineItem[]>([])
const loadingForm = ref(true)
const loadingSubmit = ref(false)
const formRef = ref()
const isConverted = ref(false)
const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref('success')

const rules = {
  required: (value: any) => !!value || value === 0 || 'Required.',
}

import { $api } from '@/utils/api'

// Mock Select Options
const customers = ref<{ title: string; value: number }[]>([])
const products = ref<{ title: string; value: number; price: number }[]>([])

// Fetch reference data
const fetchReferenceData = async () => {
  try {
    const { data: customerData } = await useApi('/customers?per_page=999').json()
    if (customerData.value?.data) {
      customers.value = customerData.value.data.map((c: any) => ({
        title: c.name,
        value: c.id,
      }))
    }

    const { data: productData } = await useApi('/products?per_page=999').json()
    if (productData.value?.data) {
      products.value = productData.value.data.map((p: any) => ({
        title: p.name,
        value: p.id,
        price: parseFloat(p.sale_price || p.price || 0),
      }))
    }

    const { data: categoryData } = await useApi('/product-categories?per_page=999').json()
    if (categoryData.value?.data) {
      categories.value = categoryData.value.data.map((c: any) => ({
        title: c.name,
        value: c.id,
      }))
    }

    const { data: taxData } = await useApi('/taxes?per_page=999').json()
    if (taxData.value?.data) {
      taxes.value = [
        { title: 'No Tax (0%)', value: 0, rate: 0 },
        ...taxData.value.data.map((t: any) => ({
          title: `${t.name} (${t.rate}%)`,
          value: t.id,
          rate: parseFloat(t.rate),
        })),
      ]
    }
    else {
      taxes.value = [
        { title: 'No Tax (0%)', value: 0, rate: 0 },
      ]
    }
  }
  catch (err) {
    console.error('Error fetching reference data:', err)
  }
}

const fetchProposalData = async () => {
  try {
    loadingForm.value = true

    await fetchReferenceData()

    const proposalId = route.params.id
    const { data, error } = await useApi(`/proposals/${proposalId}`).json()

    const [proposalRes, custRes, prodRes] = await Promise.all([
      $api(`/proposals/${proposalId}`),
      $api('/customers?per_page=100'),
      $api('/products?per_page=100')
    ])

    customers.value = (custRes.data || []).map((c: any) => ({ title: c.name, value: c.id }))
    products.value = (prodRes.data || []).map((p: any) => ({ title: p.name, value: p.id, price: Number(p.sale_price) || 0 }))

    const proposal = proposalRes.data
    form.value = {
      customer_id: proposal.customer_id || null,
      issue_date: proposal.issue_date ? proposal.issue_date.split('T')[0] : '',
      due_date: proposal.send_date ? proposal.send_date.split('T')[0] : '', // mapping send_date
      status: proposal.status === 0 ? 'Draft' : (proposal.status === 1 ? 'Sent' : (proposal.status === 2 ? 'Accepted' : 'Declined')),
      notes: proposal.notes || '',
    }

    if (proposal.items && proposal.items.length > 0) {
      items.value = proposal.items.map((i: any) => ({
        id: i.id || Date.now() + Math.random(),
        product_id: i.product_id,
        description: i.description || '',
        quantity: Number(i.quantity) || 1,
        price: Number(i.price) || 0,
        tax_rate: Number(i.tax) || 0
      }))
    } else {
      items.value = [ { id: Date.now(), product_id: null, description: '', quantity: 1, price: 0, tax_rate: 0 } ]
    }
  } catch (error) {
    console.error('Error fetching proposal data:', error)
    showSnackbar('Failed to load proposal data', 'error')
  }
  finally {
    loadingForm.value = false
  }
}

// Add/Remove Item
const addItem = () => {
  items.value.push({
    id: Date.now(),
    product_id: null,
    description: '',
    quantity: 1,
    price: 0,
    tax: '0',
    tax_rate: 0,
  })
}

const removeItem = (index: number) => {
  if (items.value.length > 1)
    items.value.splice(index, 1)
}

// Auto-populate price when product changes
const onProductChange = (item: LineItem) => {
  const product = products.value.find(p => p.value === item.product_id)
  if (product) {
    item.price = product.price
    item.description = product.title
  }
}

// Handle tax selection
const onTaxChange = (item: LineItem, taxValue: number) => {
  const tax = taxes.value.find(t => t.rate === taxValue)
  if (tax) {
    item.tax = String(tax.rate)
    item.tax_rate = tax.rate
  }
  else {
    item.tax = '0'
    item.tax_rate = 0
  }
}

// Calculations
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

const showSnackbar = (text: string, color: string = 'success') => {
  snackbarText.value = text
  snackbarColor.value = color
  snackbar.value = true
}

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    if (items.value.some(i => !i.product_id || i.quantity <= 0)) {
      showSnackbar('Please ensure all line items have a product and valid quantity selected.', 'error')

      return
    }

    loadingSubmit.value = true
    try {
      const payload = {
        customer_id: form.value.customer_id,
        issue_date: form.value.issue_date,
        due_date: form.value.due_date,
        category_id: form.value.category_id,
        status: form.value.status,
        notes: form.value.notes,
        items: items.value.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
          price: item.price,
          tax: item.tax,
          discount: 0,
          description: item.description,
        })),
      }

      const { data, error } = await useApi(`/proposals/${route.params.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
        headers: { 'Content-Type': 'application/json' },
      }).json()

      if (error.value) {
        const errData = data.value
        if (errData?.errors) {
          const firstError = Object.values(errData.errors)[0]
          showSnackbar(Array.isArray(firstError) ? firstError[0] as string : String(firstError), 'error')
        }
        else {
          showSnackbar(errData?.message || 'Failed to update proposal', 'error')
        }

        return
      }

      showSnackbar('Proposal updated successfully!', 'success')
      router.push(`/proposals/${route.params.id}`)
    }
    catch (error) {
      console.error('Error updating proposal:', error)
      showSnackbar('An error occurred while updating the proposal', 'error')
    }
    finally {
      loadingSubmit.value = false
    }
  }
}

onMounted(() => {
  fetchProposalData()
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Edit Proposal
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Modify estimate details and line items
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/proposals"
      >
        Back
      </VBtn>
    </div>

    <!-- Converted Warning -->
    <VAlert
      v-if="isConverted"
      color="warning"
      variant="tonal"
      icon="tabler-alert-triangle"
      class="mb-6"
    >
      This proposal has been converted to an invoice and cannot be edited.
    </VAlert>

    <!-- Skeleton -->
    <VRow v-if="loadingForm">
      <VCol
        cols="12"
        class="text-center py-12"
      >
        <VProgressCircular
          indeterminate
          color="primary"
        />
        <p class="mt-4 text-medium-emphasis">
          Loading proposal data...
        </p>
      </VCol>
    </VRow>

    <VForm
      v-else-if="!isConverted"
      ref="formRef"
      @submit.prevent="submitForm"
    >
      <VRow>
        <!-- Top Section: Customer & Dates -->
        <VCol cols="12">
          <VCard title="Proposal Details">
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
                    label="Category"
                    placeholder="Select Category"
                    :rules="[rules.required]"
                    required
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
                    label="Valid Until"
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
                      Line Total: ₱{{ ((item.quantity * item.price) * (1
                        + (item.tax_rate / 100))).toFixed(2) }}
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
                placeholder="Notes or terms and conditions for this proposal..."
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
            :loading="loadingSubmit"
          >
            Update Proposal
          </VBtn>
          <VBtn
            color="secondary"
            variant="tonal"
            size="large"
            :to="`/proposals/${route.params.id}`"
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
