<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'

definePage({
  meta: {
    title: 'Edit Purchase Order',
    layout: 'default',
  },
})

const route = useRoute()
const router = useRouter()
const poId = route.params.id
const loading = ref(true)
const saving = ref(false)
const formRef = ref()

const form = ref({
  vender_id: null as number | null,
  po_date: '',
  delivery_date: '',
  status: 0,
  shipping_display: 1,
  discount_apply: 0,
})

const items = ref<{ id: number; product_id: number | null; description: string; quantity: number; price: number; tax_rate: number }[]>([])

// Mock vendor list
const vendors = ref<{ title: string, value: number }[]>([])

// Mock product list
const products = ref<{ title: string, value: number, price: number }[]>([])

onMounted(async () => {
  try {
    const [venderRes, productRes, poRes] = await Promise.all([
      $api('/venders', { params: { per_page: 200 } }),
      $api('/products', { params: { per_page: 200 } }),
      $api(`/purchase-orders/${poId}`),
    ])

    const [poRes, vendRes, prodRes] = await Promise.all([
      $api(`/purchase-orders/${poId}`),
      $api('/venders?per_page=100'),
      $api('/products?per_page=100')
    ])

    vendors.value = (vendRes.data || []).map((v: any) => ({ title: v.name, value: v.id }))
    products.value = (prodRes.data || []).map((p: any) => ({ title: p.name, value: p.id, price: Number(p.purchase_price) || 0 }))

    const po = poRes.data
    form.value = {
      vender_id: po.vender_id || null,
      po_date: po.po_date ? po.po_date.split('T')[0] : '',
      delivery_date: po.delivery_date ? po.delivery_date.split('T')[0] : '',
      notes: po.notes || '',
      status: po.status === 1 ? 'Sent' : (po.status === 2 ? 'Billed' : (po.status === 3 ? 'Canceled' : 'Draft')),
      shipping_display: po.shipping_display || 1,
      discount_apply: po.discount_apply || 0,
    }

    if (po.items && po.items.length > 0) {
      items.value = po.items.map((i: any) => ({
        id: i.id || Date.now() + Math.random(),
        product_id: i.product_id,
        description: i.description || '',
        quantity: Number(i.quantity) || 1,
        price: Number(i.price) || 0,
        tax_rate: Number(i.tax) || 0,
        total: (Number(i.quantity) || 1) * (Number(i.price) || 0)
      }))
    } else {
      items.value = [{ id: 1, product_id: null, description: '', quantity: 1, price: 0, tax_rate: 0, total: 0 }]
    }
  } catch (error) {
    console.error('Error fetching PO:', error)
  }
  finally {
    loading.value = false
  }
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
  const selectedProduct = products.value.find(p => p.value === items.value[index].product_id)
  if (selectedProduct) {
    items.value[index].price = selectedProduct.price
    updateItemTotal(index)
  }
}

const removeItem = (index: number) => {
  if (items.value.length > 1)
    items.value.splice(index, 1)
}

const onProductChange = (item: typeof items.value[number]) => {
  const prod = products.value.find(p => p.value === item.product_id)
  if (prod) {
    if (!item.description)
      item.description = prod.title
    item.price = prod.price
  }
}

const subtotal = computed(() => items.value.reduce((s, i) => s + i.quantity * i.price, 0))
const totalTax = computed(() => items.value.reduce((s, i) => s + i.quantity * i.price * (i.tax_rate / 100), 0))
const grandTotal = computed(() => subtotal.value + totalTax.value)

const rules = {
  required: (v: any) => !!v || 'Required.',
}

const updatePO = async () => {
  try {
    const payload = {
      vender_id: form.value.vender_id,
      po_date: form.value.po_date,
      delivery_date: form.value.delivery_date,
      status: form.value.status === 'Sent' ? 1 : (form.value.status === 'Billed' ? 2 : (form.value.status === 'Canceled' ? 3 : 0)),
      shipping_display: form.value.shipping_display,
      discount_apply: form.value.discount_apply,
      items: items.value.map(i => ({
        product_id: i.product_id,
        quantity: i.quantity,
        tax: i.tax_rate,
        discount: 0,
        price: i.price,
        description: i.description || '',
      })),
    }

    await $api(`/purchase-orders/${poId}`, {
      method: 'PUT',
      body: payload,
    })

    router.push(`/purchase-orders/${poId}`)
  } catch (error) {
    console.error('Error updating PO:', error)
  }
}
</script>

<template>
  <div
    v-if="loading"
    class="d-flex justify-center align-center"
    style="min-height: 400px;"
  >
    <VProgressCircular
      indeterminate
      color="primary"
    />
  </div>

  <VForm
    v-else
    ref="formRef"
    @submit.prevent="updatePO"
  >
    <div class="d-flex align-center justify-space-between mb-6">
      <div class="d-flex align-center gap-4">
        <VBtn
          icon="tabler-arrow-left"
          variant="text"
          :to="`/purchase-orders/${poId}`"
        />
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
        <VBtn
          variant="tonal"
          color="secondary"
          :to="`/purchase-orders/${poId}`"
        >
          Cancel
        </VBtn>
        <VBtn
          color="primary"
          type="submit"
          :loading="saving"
        >
          Update Order
        </VBtn>
      </div>
    </div>

    <VRow>
      <VCol
        cols="12"
        md="8"
      >
        <!-- Order Details -->
        <VCard
          title="Order Details"
          class="mb-6"
        >
          <VCardText>
            <VRow>
              <VCol
                cols="12"
                md="6"
              >
                <VSelect
                  v-model="form.vender_id"
                  :items="vendors"
                  label="Vendor"
                  placeholder="Select a vendor"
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
                  :items="statusOptions"
                  item-title="title"
                  item-value="value"
                  label="Status"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <AppDateTimePicker
                  v-model="form.po_date"
                  label="Order Date"
                  :rules="[rules.required]"
                  required
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <AppDateTimePicker
                  v-model="form.delivery_date"
                  label="Expected Delivery Date"
                />
              </VCol>
            </VRow>
          </VCardText>
        </VCard>

        <!-- Line Items -->
        <VCard title="Order Items">
          <VDivider />
          <VCardText class="pa-0">
            <div class="px-6 py-4 d-none d-md-block border-b">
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

            <div
              v-for="(item, index) in items"
              :key="item.id"
              class="px-6 py-4 border-b item-row"
            >
              <VRow align="center">
                <VCol
                  cols="12"
                  md="3"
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

                <VCol
                  cols="12"
                  md="3"
                >
                  <VTextField
                    v-model="item.description"
                    placeholder="Line description"
                    density="compact"
                    hide-details
                  />
                </VCol>

                <VCol
                  cols="6"
                  md="1"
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

                <VCol
                  cols="6"
                  md="2"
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

                <VCol
                  cols="6"
                  md="1"
                  class="text-right font-weight-medium"
                >
                  ₱{{ ((item.quantity * item.price) * (1 + item.tax_rate / 100)).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                </VCol>

                <VCol
                  cols="12"
                  md="1"
                  class="text-center"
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
          <VCardText class="pa-4">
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
      </VCol>

      <!-- Sidebar -->
      <VCol
        cols="12"
        md="4"
      >
        <div class="sticky-sidebar">
          <VCard>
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
              <VBtn
                type="submit"
                color="primary"
                block
                size="large"
                :loading="saving"
              >
                Update Order
              </VBtn>
            </VCardText>
          </VCard>
        </div>
      </VCol>
    </VRow>
  </VForm>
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
