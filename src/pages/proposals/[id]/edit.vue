<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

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
  status: 'Draft',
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

const items = ref<LineItem[]>([])
const loadingForm = ref(true)
const loadingSubmit = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
  minQuantity: (value: number) => value > 0 || 'Must be greater than 0.',
}

import { $api } from '@/utils/api'

// Mock Select Options
const customers = ref<{ title: string; value: number }[]>([])
const products = ref<{ title: string; value: number; price: number }[]>([])

const taxes = ref([
  { title: 'No Tax (0%)', value: 0 },
  { title: 'VAT (20%)', value: 20 },
  { title: 'Sales Tax (5%)', value: 5 },
])

const statuses = ['Draft', 'Sent', 'Accepted', 'Declined']

const fetchProposalData = async () => {
  try {
    loadingForm.value = true

    const proposalId = route.params.id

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

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    if (items.value.some(i => !i.product_id || i.quantity <= 0)) {
      alert('Please ensure all line items have a product and valid quantity selected.')

      return
    }

    loadingSubmit.value = true
    try {
      const payload = {
        ...form.value,
        items: items.value,
        subtotal: subtotal.value,
        total_tax: totalTax.value,
        grand_total: grandTotal.value,
      }

      // TODO: Replace with actual API call
      console.log('Submitting proposal update:', payload)

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))

      router.push(`/proposals/${route.params.id}`)
    }
    catch (error) {
      console.error('Error updating proposal:', error)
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

    <!-- Skeleton -->
    <VRow v-if="loadingForm">
      <VCol
        cols="12"
        class="text-center"
      >
        <VProgressCircular
          indeterminate
          color="primary"
        />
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
                    v-model="form.status"
                    :items="statuses"
                    label="Status"
                    :rules="[rules.required]"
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
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <AppDateTimePicker
                    v-model="form.due_date"
                    label="Valid Until"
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
                      v-model="item.tax_rate"
                      :items="taxes"
                      label="Tax"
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
  </div>
</template>
