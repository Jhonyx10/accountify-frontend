<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'
import { useSnackbar } from '@/composables/useSnackbar'

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Bill',
  },
})

const router = useRouter()
const route = useRoute()
const { showSnackbar } = useSnackbar()

// Header level info
const form = ref({
  vendor_id: null as number | null,
  bill_number: '',
  order_number: '',
  bill_date: '',
  due_date: '',
  category_id: 1, // Default, assuming backend requires it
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

const statusOptions = [
  { title: 'Draft', value: 0 },
  { title: 'Open', value: 1 },
  { title: 'Paid', value: 2 },
  { title: 'Cancelled', value: 3 },
]

const vendors = ref<{ title: string; value: number }[]>([])
const products = ref<{ title: string; value: number; price: number }[]>([])
const categories = ref<{ title: string; value: number }[]>([])

const fetchBillData = async () => {
  try {
    loadingForm.value = true

    const billId = route.params.id

    const [vendorsRes, productsRes, catRes] = await Promise.all([
      $api('/venders?per_page=100'),
      $api('/products?per_page=100'),
      $api('/categories?per_page=100'),
    ])

    vendors.value = (vendorsRes.data || []).map((v: any) => ({ title: v.name, value: v.id }))
    products.value = (productsRes.data || []).map((p: any) => ({ title: p.name, value: p.id, price: Number(p.purchase_price) || 0 }))
    categories.value = (catRes.data || [])
      .filter((c: any) => c.type?.toLowerCase() === 'expense')
      .map((c: any) => ({ title: c.name, value: c.id }))

    try {
      const billRes = await $api(`/bills/${billId}`)
      const bill = billRes.data

      form.value = {
        vendor_id: bill.vender_id || null,
        bill_number: bill.bill_id || '',
        order_number: bill.order_number || '',
        bill_date: bill.bill_date ? bill.bill_date.split('T')[0] : '',
        due_date: bill.due_date ? bill.due_date.split('T')[0] : '',
        category_id: bill.category_id || 1,
        status: bill.status ?? 0,
        notes: bill.notes || '',
      }

      if (bill.products && bill.products.length > 0) {
        items.value = bill.products.map((p: any) => ({
          id: p.id || Date.now() + Math.random(),
          product_id: p.product_id,
          description: p.description || '',
          quantity: Number(p.quantity) || 1,
          price: Number(p.price) || 0,
          tax_rate: Number(p.tax) || 0,
        }))
      }
      else {
        items.value = [{ id: Date.now(), product_id: null, description: '', quantity: 1, price: 0, tax_rate: 0 }]
      }
    }
    catch (e) {
      console.error('Failed to load bill, using defaults', e)
    }
  }
  catch (error) {
    console.error('Error fetching data:', error)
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
  const prod = products.value.find(p => p.value === item.product_id)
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
        vender_id: form.value.vendor_id,
        order_number: form.value.order_number,
        bill_date: form.value.bill_date,
        due_date: form.value.due_date,
        category_id: form.value.category_id,
        status: form.value.status,
        notes: form.value.notes,
        items: items.value.map(i => ({
          product_id: i.product_id,
          description: i.description,
          quantity: i.quantity,
          price: i.price,
          tax: i.tax_rate,
          discount: 0,
        })),
      }

      await $api(`/bills/${route.params.id}`, {
        method: 'PUT',
        body: payload,
      })

      showSnackbar('Bill updated successfully')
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
      <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/bills">
        Cancel Edit
      </VBtn>
    </div>

    <!-- Skeleton -->
    <VRow v-if="loadingForm">
      <VCol cols="12" class="text-center mt-12">
        <VProgressCircular indeterminate color="primary" />
      </VCol>
    </VRow>

    <VForm v-else ref="formRef" @submit.prevent="submitForm">
      <VRow>
        <!-- Header Metadata -->
        <VCol cols="12" xl="9">
          <VCard class="mb-6">
            <VCardText class="pa-6">
              <VRow>
                <VCol cols="12" md="6">
                  <VSelect v-model="form.vendor_id" :items="vendors" label="Vendor" :rules="[rules.required]" required
                    prepend-inner-icon="tabler-building-store" />
                </VCol>

                <VCol cols="12" md="6">
                  <VSelect v-model="form.category_id" :items="categories" label="Category" :rules="[rules.required]"
                    required prepend-inner-icon="tabler-category" />
                </VCol>

                <VCol cols="12" md="3">
                  <AppDateTimePicker v-model="form.bill_date" label="Bill Date" :rules="[rules.required]" required />
                </VCol>

                <VCol cols="12" md="3">
                  <AppDateTimePicker v-model="form.due_date" label="Due Date" :rules="[rules.required]" required />
                </VCol>

                <VCol cols="12" md="3">
                  <VTextField v-model="form.bill_number" label="Bill Number (Internal)" :rules="[rules.required]"
                    required />
                </VCol>

                <VCol cols="12" md="3">
                  <VTextField v-model="form.order_number" label="Order / P.O. Number (Optional)" />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>

          <!-- Dynamic Line Items -->
          <VCard title="Itemized Expenses" class="mb-6">
            <VCardText>
              <div v-for="(item, index) in items" :key="item.id"
                class="d-flex flex-column mb-4 border rounded pa-4 bg-var-theme-background">
                <div class="d-flex justify-space-between align-center mb-3">
                  <span class="text-subtitle-1 font-weight-bold">Item #{{ index + 1 }}</span>
                  <VBtn icon="tabler-trash" variant="text" color="error" size="small" :disabled="items.length === 1"
                    @click="removeItem(index)" />
                </div>

                <VRow>
                  <VCol cols="12">
                    <VSelect v-model="item.product_id" :items="products" label="Product" density="compact" clearable
                      @update:model-value="onProductChange(item)" />
                  </VCol>

                  <VCol cols="12">
                    <VTextField v-model="item.description" label="Description" density="compact" />
                  </VCol>

                  <VCol cols="12" sm="4">
                    <VTextField v-model.number="item.quantity" type="number" label="Qty" density="compact" min="1" />
                  </VCol>

                  <VCol cols="12" sm="4">
                    <VTextField v-model.number="item.price" type="number" label="Price" prefix="₱" density="compact"
                      step="0.01" />
                  </VCol>

                  <VCol cols="12" sm="4">
                    <VTextField v-model.number="item.tax_rate" type="number" label="Tax" suffix="%" density="compact"
                      min="0" />
                  </VCol>
                </VRow>

                <div class="text-right mt-2">
                  <span class="text-subtitle-1 font-weight-bold">
                    Line Total: ₱{{ ((item.quantity * item.price) * (1 + item.tax_rate / 100)).toLocaleString('en-PH', {
                      minimumFractionDigits: 2
                    }) }}
                  </span>
                </div>
              </div>

              <VBtn color="primary" variant="tonal" prepend-icon="tabler-plus" class="mt-2" @click="addItem">
                Add Line Item
              </VBtn>
            </VCardText>
          </VCard>

          <VCard title="Additional Notes">
            <VCardText>
              <VTextarea v-model="form.notes" rows="3" placeholder="Memo, payment instructions, or terms..." />
            </VCardText>
          </VCard>
        </VCol>

        <!-- Sidebar / Totals -->
        <VCol cols="12" xl="3">
          <div class="sticky-sidebar">
            <VCard class="mb-6">
              <VCardText class="pa-6">
                <div class="d-flex justify-space-between mb-3 text-body-1">
                  <span class="text-medium-emphasis">Subtotal</span>
                  <span class="font-weight-medium">₱{{ subtotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })
                  }}</span>
                </div>
                <div class="d-flex justify-space-between mb-4 text-body-1">
                  <span class="text-medium-emphasis">Total Tax</span>
                  <span class="font-weight-medium">₱{{ totalTax.toLocaleString('en-PH', { minimumFractionDigits: 2 })
                  }}</span>
                </div>

                <VDivider class="mb-4" />

                <div class="d-flex justify-space-between align-center mb-6">
                  <span class="text-h6 font-weight-bold">Grand Total</span>
                  <span class="text-h4 font-weight-bold text-primary">
                    ₱{{ grandTotal.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </span>
                </div>

                <VSelect v-model="form.status" :items="statusOptions" label="Update Status" item-title="title"
                  item-value="value" variant="outlined" class="mb-6" />

                <VBtn type="submit" color="primary" block size="large" :loading="loadingSubmit">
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
