<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'
import { useSnackbar } from '@/composables/useSnackbar'

definePage({
  meta: {
    title: 'Edit Purchase Order',
    layout: 'default',
  },
})

const route = useRoute()
const router = useRouter()
const { showSnackbar } = useSnackbar()
const poId = route.params.id
const loading = ref(true)
const saving = ref(false)
const formRef = ref()

const form = ref({
  vender_id: null as number | null,
  po_date: '',
  delivery_date: '',
  status: 0,
  category_id: null as number | null,
  shipping_display: 1,
  discount_apply: 0,
  notes: '',
})

const items = ref<{ id: number; product_id: number | null; description: string; quantity: number; price: number; tax_rate: number }[]>([])

const vendors = ref<{ title: string; value: number }[]>([])
const products = ref<{ title: string; value: number; price: number }[]>([])
const categories = ref<{ title: string; value: number }[]>([])

const statusOptions = [
  { title: 'Draft', value: 0 },
  { title: 'Sent', value: 1 },
  { title: 'Billed', value: 2 },
  { title: 'Canceled', value: 3 },
]

onMounted(async () => {
  try {
    const [poRes, vendRes, prodRes, catRes] = await Promise.all([
      $api(`/purchase-orders/${poId}`),
      $api('/venders?per_page=100'),
      $api('/products?per_page=100'),
      $api('/categories?per_page=100'),
    ])

    vendors.value = (vendRes.data || []).map((v: any) => ({ title: v.name, value: v.id }))
    products.value = (prodRes.data || []).map((p: any) => ({ title: p.name, value: p.id, price: Number(p.purchase_price) || 0 }))
    categories.value = (catRes.data || []).map((c: any) => ({ title: c.name, value: c.id }))

    const po = poRes.data

    form.value = {
      vender_id: po.vender_id || null,
      po_date: po.po_date ? po.po_date.split('T')[0] : '',
      delivery_date: po.delivery_date ? po.delivery_date.split('T')[0] : '',
      status: po.status ?? 0,
      category_id: po.category_id || null,
      shipping_display: po.shipping_display || 1,
      discount_apply: po.discount_apply || 0,
      notes: po.notes || '',
    }

    if (po.items && po.items.length > 0) {
      items.value = po.items.map((i: any) => ({
        id: i.id || Date.now() + Math.random(),
        product_id: i.product_id,
        description: i.description || '',
        quantity: Number(i.quantity) || 1,
        price: Number(i.price) || 0,
        tax_rate: Number(i.tax) || 0,
      }))
    }
    else {
      items.value = [{ id: Date.now(), product_id: null, description: '', quantity: 1, price: 0, tax_rate: 0 }]
    }
  }
  catch (error) {
    console.error('Error fetching PO:', error)
  }
  finally {
    loading.value = false
  }
})

const addItem = () => {
  items.value.push({ id: Date.now(), product_id: null, description: '', quantity: 1, price: 0, tax_rate: 0 })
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
  const { valid } = await formRef.value.validate()
  if (!valid)
    return

  saving.value = true
  try {
    const payload = {
      vender_id: form.value.vender_id,
      po_date: form.value.po_date,
      delivery_date: form.value.delivery_date || null,
      status: form.value.status,
      category_id: form.value.category_id || 0,
      shipping_display: form.value.shipping_display,
      discount_apply: form.value.discount_apply,
      notes: form.value.notes,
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

    showSnackbar('Purchase order updated successfully')
    router.push(`/purchase-orders/${poId}`)
  }
  catch (error) {
    console.error('Error updating PO:', error)
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <div v-if="loading" class="d-flex justify-center align-center" style="min-height: 400px;">
    <VProgressCircular indeterminate color="primary" />
  </div>

  <VForm v-else ref="formRef" @submit.prevent="updatePO">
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
        <VBtn color="primary" type="submit" :loading="saving">
          Update Order
        </VBtn>
      </div>
    </div>

    <VRow>
      <VCol cols="12" md="8">
        <VCard title="Order Details" class="mb-6">
          <VCardText>
            <VRow>
              <VCol cols="12" md="4">
                <VSelect v-model="form.vender_id" :items="vendors" label="Vendor" placeholder="Select a vendor"
                  :rules="[rules.required]" required />
              </VCol>

              <VCol cols="12" md="4">
                <VSelect v-model="form.category_id" :items="categories" label="Category" placeholder="Select a category"
                  :rules="[rules.required]" required />
              </VCol>

              <VCol cols="12" md="4">
                <VSelect v-model="form.status" :items="statusOptions" item-title="title" item-value="value"
                  label="Status" />
              </VCol>

              <VCol cols="12" md="6">
                <AppDateTimePicker v-model="form.po_date" label="Order Date" :rules="[rules.required]" required />
              </VCol>

              <VCol cols="12" md="6">
                <AppDateTimePicker v-model="form.delivery_date" label="Expected Delivery Date" />
              </VCol>
            </VRow>
          </VCardText>
        </VCard>

        <VCard title="Order Items">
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
                  minimumFractionDigits: 2 }) }}
                </span>
              </div>
            </div>

            <VBtn color="primary" variant="tonal" prepend-icon="tabler-plus" class="mt-2" @click="addItem">
              Add Line Item
            </VBtn>
          </VCardText>
        </VCard>

        <VCard title="Additional Notes" class="mt-6">
          <VCardText>
            <VTextarea v-model="form.notes" placeholder="Notes or terms and conditions for this purchase order..."
              rows="4" hide-details />
          </VCardText>
        </VCard>
      </VCol>

      <VCol cols="12" md="4">
        <div class="sticky-sidebar">
          <VCard>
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
              <VBtn type="submit" color="primary" block size="large" :loading="saving">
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
