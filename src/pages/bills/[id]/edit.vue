<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Bill',
  },
})

const router = useRouter()
const route = useRoute()

// Header level info
const form = ref({
  vendor_id: null as number | null,
  bill_number: '',
  order_number: '',
  bill_date: '',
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

// Line items array
const items = ref<LineItem[]>([])
const loadingForm = ref(true)
const loadingSubmit = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
  positiveNumber: (value: number) => value >= 0 || 'Must be >= 0.',
  quantity: (value: number) => value > 0 || 'Must be > 0.',
}

// Mocks
const vendors = [
  { title: 'Acme Cloud Hosting', value: 101 },
  { title: 'LexCorp Logistics', value: 102 },
  { title: 'Central City Supplies', value: 103 },
]

const products = [
  { title: 'Server Rack 42U', value: 1, price: 1200.00 },
  { title: 'Freight Shipping (Intl)', value: 2, price: 450.00 },
  { title: 'Office Paper (Ream)', value: 3, price: 5.50 },
  { title: 'Consulting Retainer (Tier 1)', value: 4, price: 5000.00 },
]

const statusOptions = ['Draft', 'Open', 'Paid', 'Cancelled']

const fetchBillData = async () => {
  try {
    loadingForm.value = true

    const billId = route.params.id

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 600))

    form.value = {
      vendor_id: 101,
      bill_number: 'BILL-0042',
      order_number: 'PO-99120',
      bill_date: '2024-03-01',
      due_date: '2024-03-31',
      status: 'Open',
      notes: 'Monthly enterprise tier hosting including dedicated database cluster.',
    }

    items.value = [
      { id: 1, product_id: null, description: 'Enterprise Server Plan', quantity: 1, price: 3000.00, tax_rate: 8.0 },
      { id: 2, product_id: null, description: 'DDoS Protection Add-on', quantity: 1, price: 200.00, tax_rate: 5.0 },
    ]
  }
  catch (error) {
    console.error('Error fetching bill data:', error)
  }
  finally {
    loadingForm.value = false
  }
}

// Line Item Logic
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
  const prod = products.find(p => p.value === item.product_id)
  if (prod) {
    if (!item.description)
      item.description = prod.title
    item.price = prod.price
  }
}

// Computations
const subtotal = computed(() => {
  return items.value.reduce((sum, item) => sum + (item.quantity * item.price), 0)
})

const totalTax = computed(() => {
  return items.value.reduce((sum, item) => {
    const itemTotal = item.quantity * item.price

    return sum + (itemTotal * (item.tax_rate / 100))
  }, 0)
})

const grandTotal = computed(() => subtotal.value + totalTax.value)

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid && items.value.length > 0) {
    loadingSubmit.value = true
    try {
      const payload = {
        ...form.value,
        items: items.value,
        subtotal: subtotal.value,
        tax: totalTax.value,
        total: grandTotal.value,
      }

      console.log('Submitting updated bill:', payload)

      await new Promise(resolve => setTimeout(resolve, 800))

      router.push(`/bills/${route.params.id}`)
    }
    catch (error) {
      console.error('Error updating bill:', error)
    }
    finally {
      loadingSubmit.value = false
    }
  }
}

onMounted(() => {
  fetchBillData()
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Edit Bill
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Modify existing payable records
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/bills"
      >
        Cancel Edit
      </VBtn>
    </div>

    <!-- Skeleton -->
    <VRow v-if="loadingForm">
      <VCol
        cols="12"
        class="text-center mt-12"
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
        <!-- Header Metadata -->
        <VCol
          cols="12"
          xl="9"
        >
          <VCard class="mb-6">
            <VCardText class="pa-6">
              <VRow>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.vendor_id"
                    :items="vendors"
                    label="Vendor"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-building-store"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="3"
                >
                  <AppDateTimePicker
                    v-model="form.bill_date"
                    label="Bill Date"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="3"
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
                  <VTextField
                    v-model="form.bill_number"
                    label="Bill Number (Internal)"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="4"
                >
                  <VTextField
                    v-model="form.order_number"
                    label="Order / P.O. Number (Optional)"
                  />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>

          <!-- Dynamic Line Items -->
          <VCard
            title="Itemized Expenses"
            class="mb-6"
          >
            <VDivider />
            <VCardText class="pa-0">
              <div class="px-6 py-4 bg-var-theme-background d-none d-md-block border-b">
                <VRow class="text-caption font-weight-bold text-uppercase text-medium-emphasis">
                  <VCol cols="3">
                    Item / Service
                  </VCol>
                  <VCol cols="3">
                    Description
                  </VCol>
                  <VCol
                    cols="1"
                    class="text-center"
                  >
                    Qty
                  </VCol>
                  <VCol cols="2">
                    Unit Price
                  </VCol>
                  <VCol cols="1">
                    Tax %
                  </VCol>
                  <VCol
                    cols="1"
                    class="text-right"
                  >
                    Total
                  </VCol>
                  <VCol
                    cols="1"
                    class="text-center"
                  >
                    Act
                  </VCol>
                </VRow>
              </div>

              <!-- Loop rows -->
              <div
                v-for="(item, index) in items"
                :key="item.id"
                class="px-6 py-4 border-b item-row"
              >
                <VRow align="center">
                  <!-- Product Select -->
                  <VCol
                    cols="12"
                    md="3"
                    class="pb-0 pb-md-3"
                  >
                    <VSelect
                      v-model="item.product_id"
                      :items="products"
                      label="Select Product"
                      density="compact"
                      hide-details
                      clearable
                      @update:model-value="onProductChange(item)"
                    />
                  </VCol>

                  <!-- Description -->
                  <VCol
                    cols="12"
                    md="3"
                    class="pb-0 pb-md-3"
                  >
                    <VTextField
                      v-model="item.description"
                      placeholder="Line description"
                      density="compact"
                      hide-details
                    />
                  </VCol>

                  <!-- Quantity -->
                  <VCol
                    cols="6"
                    md="1"
                    class="pb-0 pb-md-3"
                  >
                    <VTextField
                      v-model.number="item.quantity"
                      type="number"
                      label="Qty"
                      density="compact"
                      hide-details
                      min="1"
                    />
                  </VCol>

                  <!-- Unit Price -->
                  <VCol
                    cols="6"
                    md="2"
                    class="pb-0 pb-md-3"
                  >
                    <VTextField
                      v-model.number="item.price"
                      type="number"
                      label="Price"
                      prefix="₱"
                      density="compact"
                      hide-details
                      step="0.01"
                    />
                  </VCol>

                  <!-- Tax Rate -->
                  <VCol
                    cols="6"
                    md="1"
                  >
                    <VTextField
                      v-model.number="item.tax_rate"
                      type="number"
                      label="Tax"
                      suffix="%"
                      density="compact"
                      hide-details
                      min="0"
                    />
                  </VCol>

                  <!-- Total -->
                  <VCol
                    cols="6"
                    md="1"
                    class="text-right font-weight-medium"
                  >
                    ₱{{ ((item.quantity * item.price) * (1 + item.tax_rate
                      / 100)).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </VCol>

                  <!-- Remove Action -->
                  <VCol
                    cols="12"
                    md="1"
                    class="text-center mt-2 mt-md-0"
                  >
                    <VBtn
                      icon="tabler-trash"
                      color="error"
                      variant="text"
                      size="small"
                      :disabled="items.length === 1"
                      @click="removeItem(index)"
                    />
                  </VCol>
                </VRow>
              </div>
            </VCardText>

            <VCardText class="pa-4 bg-var-theme-surface">
              <VBtn
                color="primary"
                variant="tonal"
                prepend-icon="tabler-plus"
                size="small"
                @click="addItem"
              >
                Add Line Item
              </VBtn>
            </VCardText>
          </VCard>

          <VCard title="Additional Notes">
            <VCardText>
              <VTextarea
                v-model="form.notes"
                rows="3"
                placeholder="Memo, payment instructions, or terms..."
              />
            </VCardText>
          </VCard>
        </VCol>

        <!-- Sidebar / Totals -->
        <VCol
          cols="12"
          xl="3"
        >
          <div class="sticky-sidebar">
            <VCard class="mb-6">
              <VCardText class="pa-6">
                <div class="d-flex justify-space-between mb-3 text-body-1">
                  <span class="text-medium-emphasis">Subtotal</span>
                  <span class="font-weight-medium">₱{{ subtotal.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</span>
                </div>
                <div class="d-flex justify-space-between mb-4 text-body-1">
                  <span class="text-medium-emphasis">Total Tax</span>
                  <span class="font-weight-medium">₱{{ totalTax.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</span>
                </div>

                <VDivider class="mb-4" />

                <div class="d-flex justify-space-between align-center mb-6">
                  <span class="text-h6 font-weight-bold">Grand Total</span>
                  <span class="text-h4 font-weight-bold text-primary">
                    ₱{{ grandTotal.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </span>
                </div>

                <VSelect
                  v-model="form.status"
                  :items="statusOptions"
                  label="Update Status"
                  variant="outlined"
                  class="mb-6"
                />

                <VBtn
                  type="submit"
                  color="primary"
                  block
                  size="large"
                  :loading="loadingSubmit"
                >
                  Update Bill
                </VBtn>
              </VCardText>
            </VCard>
          </div>
        </VCol>
      </VRow>
    </VForm>
  </div>
</template>

<style scoped>
.sticky-sidebar {
    position: sticky;
    top: 24px;
}

.item-row:hover {
    background-color: rgba(var(--v-theme-on-surface), 0.02);
}
</style>
