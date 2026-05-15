<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useApi } from '@/composables/useApi'

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Item',
  },
})

const router = useRouter()
const route = useRoute()

const form = ref({
  name: '',
  sku: '',
  type: 'product',
  sale_price: null as number | null,
  purchase_price: null as number | null,
  tax_id: null as number | null,
  category_id: null as number | null,
  unit_id: null as number | null,
  description: '',
})

const loadingForm = ref(true)
const loadingSubmit = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
  positiveNumber: (value: number) => value >= 0 || 'Must be 0 or greater.',
}

const itemTypes = [
  { title: 'Product', value: 'product' },
  { title: 'Service', value: 'service' }
]
const categories = ref<{ title: string, value: number }[]>([])
const units = ref<{ title: string, value: number }[]>([])
const taxes = ref<{ title: string, value: number }[]>([])

const fetchProductData = async () => {
  try {
    loadingForm.value = true
    const productId = route.params.id

    const [productRes, catRes, unitRes, taxRes] = await Promise.all([
      useApi(`/products/${productId}`).get().json(),
      useApi('/product-categories?per_page=100').get().json(),
      useApi('/product-units?per_page=100').get().json(),
      useApi('/taxes?per_page=100').get().json()
    ])

    if (catRes.data.value?.data) {
      categories.value = catRes.data.value.data.map((c: any) => ({ title: c.name, value: c.id }))
    }
    if (unitRes.data.value?.data) {
      units.value = unitRes.data.value.data.map((u: any) => ({ title: u.name, value: u.id }))
    }
    if (taxRes.data.value?.data) {
      taxes.value = taxRes.data.value.data.map((t: any) => ({ title: `${t.name} (${t.rate}%)`, value: t.id }))
    }

    if (productRes.error.value) {
      throw new Error('Failed to fetch product data')
    }

    const item = productRes.data.value?.data
    if (item) {
      form.value = {
        name: item.name || '',
        sku: item.sku || '',
        type: item.type || 'product',
        sale_price: Number(item.sale_price) || 0,
        purchase_price: item.purchase_price ? Number(item.purchase_price) : null,
        tax_id: item.tax_id || null,
        category_id: item.category_id || null,
        unit_id: item.unit_id || null,
        description: item.description || '',
      }
    }
  }
  catch (error) {
    console.error('Error fetching component data:', error)
    alert(error)
  }
  finally {
    loadingForm.value = false
  }
}

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    loadingSubmit.value = true
    try {
      const payload = { ...form.value }

      if (payload.type === 'service') {
        payload.purchase_price = 0
      }

      const { data, error } = await useApi(`/products/${route.params.id}`).put(payload).json()

      if (error.value) {
        const firstErrorKey = Object.keys(data.value?.errors || {})[0]
        const firstErrorMsg = firstErrorKey ? data.value.errors[firstErrorKey][0] : 'Failed to update item'
        throw new Error(firstErrorMsg)
      }

      router.push(`/products/${route.params.id}`)
    }
    catch (error) {
      console.error('Error updating item:', error)
      alert(error)
    }
    finally {
      loadingSubmit.value = false
    }
  }
}

onMounted(() => {
  fetchProductData()
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Edit Item
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Modify catalogue and pricing information
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/products"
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

    <!-- Form -->
    <VForm
      v-else
      ref="formRef"
      @submit.prevent="submitForm"
    >
      <VRow>
        <VCol
          cols="12"
          md="8"
        >
          <VCard
            title="General Information"
            class="mb-6"
          >
            <VCardText>
              <VRow>
                <VCol cols="12">
                  <VTextField
                    v-model="form.name"
                    label="Name"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  sm="6"
                >
                  <VTextField
                    v-model="form.sku"
                    label="SKU (Stock Keeping Unit)"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  sm="6"
                >
                  <VSelect
                    v-model="form.type"
                    :items="itemTypes"
                    item-title="title"
                    item-value="value"
                    label="Item Type"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol cols="12">
                  <VTextarea
                    v-model="form.description"
                    label="Description"
                    rows="4"
                    placeholder="Provide a detailed description of the item..."
                  />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>

          <VCard title="Pricing & Tax">
            <VCardText>
              <VRow>
                <VCol
                  cols="12"
                  sm="6"
                >
                  <VTextField
                    v-model.number="form.sale_price"
                    label="Sale Price"
                    type="number"
                    prefix="₱"
                    min="0"
                    step="0.01"
                    :rules="[rules.required, rules.positiveNumber]"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  sm="6"
                >
                  <VTextField
                    v-model.number="form.purchase_price"
                    label="Purchase Price (Cost)"
                    type="number"
                    prefix="₱"
                    min="0"
                    step="0.01"
                    :disabled="form.type === 'service'"
                    :hint="form.type === 'service' ? 'Not applicable for services' : ''"
                    persistent-hint
                  />
                </VCol>

                <VCol cols="12">
                  <VSelect
                    v-model="form.tax_id"
                    :items="taxes"
                    item-title="title"
                    item-value="value"
                    label="Applicable Tax Rate"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Sidebar Config -->
        <VCol
          cols="12"
          md="4"
        >
          <VCard
            title="Classification"
            class="h-100"
          >
            <VCardText>
              <VRow>
                <VCol cols="12">
                  <VSelect
                    v-model="form.category_id"
                    :items="categories"
                    item-title="title"
                    item-value="value"
                    label="Category"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol cols="12">
                  <VSelect
                    v-model="form.unit_id"
                    :items="units"
                    item-title="title"
                    item-value="value"
                    label="Unit of Measurement"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
              </VRow>

              <div class="mt-8">
                <VBtn
                  type="submit"
                  color="primary"
                  block
                  size="large"
                  :loading="loadingSubmit"
                >
                  Update Item
                </VBtn>
                <VBtn
                  color="secondary"
                  variant="tonal"
                  block
                  size="large"
                  class="mt-4"
                  :to="`/products/${route.params.id}`"
                >
                  Cancel
                </VBtn>
              </div>
            </VCardText>
          </VCard>
        </VCol>
      </VRow>
    </VForm>
  </div>
</template>
