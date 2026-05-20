<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useApi } from '@/composables/useApi'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    layout: 'default',
    title: 'Add Manual Stock',
  },
})

const router = useRouter()
const route = useRoute()

const form = ref({
  product_id: null as number | null,
  quantity: 1,
  reason: 'Restock',
  notes: '',
})

const loadingForm = ref(false)
const loadingSubmit = ref(false)
const formRef = ref()

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showMessage = (message: string) => {
  messageContent.value = message
  isMessageDialogVisible.value = true
}

const rules = {
  required: (value: any) => !!value || 'Required.',
  nonzero: (value: number) => value !== 0 || 'Must not be zero.',
}

const products = ref<{ title: string; value: number; current_stock: number }[]>([])

const reasons = [
  'Restock',
  'Initial Inventory',
  'Correction (Found)',
  'Correction (Lost/Damaged)',
  'Customer Return',
]

const preselectProduct = () => {
  if (route.query.product_id) {
    const id = Number(route.query.product_id)

    form.value.product_id = id
  }
}

const fetchProducts = async () => {
  try {
    const { data } = await useApi('/product-stock/summary').get().json()
    if (data.value && data.value.data) {
      products.value = data.value.data.map((p: any) => ({
        title: `${p.product_name} (${p.product_sku || 'No SKU'})`,
        value: p.product_id,
        current_stock: p.current_stock,
      }))

      preselectProduct()
    }
  }
  catch (err) {
    console.error('Error fetching products for stock:', err)
  }
}

onMounted(() => {
  fetchProducts()
})

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    loadingSubmit.value = true
    try {
      const payload = {
        product_id: form.value.product_id,
        quantity: form.value.quantity,
        type: form.value.reason,
        description: form.value.notes,
      }

      await useApi('/product-stock').post(payload).json()

      router.push('/product-stock')
    }
    catch (error: any) {
      console.error('Error adjusting stock:', error)
      showMessage(error?.response?._data?.message || 'Failed to adjust stock. Please check fields.')
    }
    finally {
      loadingSubmit.value = false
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
          Add Manual Stock Adjustment
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manually adjust inventory levels outside of purchases/sales
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/product-stock"
      >
        Back
      </VBtn>
    </div>

    <!-- Form -->
    <VRow justify="center">
      <VCol
        cols="12"
        md="8"
        lg="6"
      >
        <VCard>
          <VCardText class="pa-6">
            <VForm
              ref="formRef"
              @submit.prevent="submitForm"
            >
              <VRow>
                <VCol cols="12">
                  <VSelect
                    v-model="form.product_id"
                    :items="products"
                    label="Select Product"
                    placeholder="Choose a product to adjust"
                    :rules="[rules.required]"
                    required
                  />
                  <!-- Hint showing current stock if product selected -->
                  <div
                    v-if="form.product_id"
                    class="text-caption mt-1 d-flex align-center gap-1 text-medium-emphasis"
                  >
                    <VIcon
                      icon="tabler-box"
                      size="14"
                    />
                    Current Stock Base: <strong>{{ products.find(p => p.value === form.product_id)?.current_stock
                    }}</strong>
                  </div>
                </VCol>

                <VCol cols="12">
                  <VTextField
                    v-model.number="form.quantity"
                    label="Quantity to Add/Remove"
                    type="number"
                    :rules="[rules.required, rules.nonzero]"
                    required
                    hint="Use a negative number to reduce stock (e.g., -5 for damaged goods)."
                    persistent-hint
                  />
                </VCol>

                <VCol cols="12">
                  <VSelect
                    v-model="form.reason"
                    :items="reasons"
                    label="Reason for Adjustment"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol cols="12">
                  <VTextarea
                    v-model="form.notes"
                    label="Additional Notes"
                    rows="3"
                    placeholder="Optional details about this adjustment..."
                  />
                </VCol>

                <VCol
                  cols="12"
                  class="mt-4"
                >
                  <VBtn
                    type="submit"
                    color="primary"
                    block
                    size="large"
                    :loading="loadingSubmit"
                  >
                    Confirm Adjustment
                  </VBtn>
                </VCol>
              </VRow>
            </VForm>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <MessageDialog
      v-model:is-dialog-visible="isMessageDialogVisible"
      :message="messageContent"
      color="error"
      icon="tabler-alert-circle"
    />
  </div>
</template>
