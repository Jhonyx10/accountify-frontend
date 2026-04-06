<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import CustomFieldsForm from '@/components/CustomFieldsForm.vue'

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
  type: 'Product',
  sale_price: null as number | null,
  purchase_price: null as number | null,
  tax_rate: 0,
  category: '',
  unit: '',
  description: '',
  custom_fields: {},
})

const loadingForm = ref(true)
const loadingSubmit = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
  positiveNumber: (value: number) => value >= 0 || 'Must be 0 or greater.',
}

// Mock Options
const itemTypes = ['Product', 'Service']
const categories = ['Hardware', 'Software', 'Service', 'Hosting', 'Furniture', 'Other']
const units = ['Piece', 'Hour', 'Month', 'Year', 'Box', 'Kg']

const taxes = [
  { title: 'No Tax (0%)', value: 0 },
  { title: 'Sales Tax (5%)', value: 5 },
  { title: 'VAT (10%)', value: 10 },
  { title: 'GST (15%)', value: 15 },
]

const fetchProductData = async () => {
  try {
    loadingForm.value = true

    const productId = route.params.id

    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 500))

    // Mock data population
    form.value = {
      name: 'Server Hosting (Year)',
      sku: 'SRV-HST-01',
      type: 'Service',
      sale_price: 1200.00,
      purchase_price: null,
      tax_rate: 5,
      category: 'Hosting',
      unit: 'Year',
      description: 'Annual dedicated server hosting with 99.9% uptime SLA.',
      custom_fields: {},
    }
  }
  catch (error) {
    console.error('Error fetching component data:', error)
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

      // If service, potentially clear out purchase_price logic
      if (payload.type === 'Service')
        payload.purchase_price = null

      // TODO: Replace with actual API call
      console.log('Submitting updated item:', payload)

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))

      router.push(`/products/${route.params.id}`)
    }
    catch (error) {
      console.error('Error updating item:', error)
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
                    :disabled="form.type === 'Service'"
                    :hint="form.type === 'Service' ? 'Not applicable for services' : ''"
                    persistent-hint
                  />
                </VCol>

                <VCol cols="12">
                  <VSelect
                    v-model="form.tax_rate"
                    :items="taxes"
                    label="Applicable Tax Rate"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>

          <CustomFieldsForm
            moduleName="Product"
            v-model="form.custom_fields"
          />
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
                    v-model="form.category"
                    :items="categories"
                    label="Category"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol cols="12">
                  <VSelect
                    v-model="form.unit"
                    :items="units"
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
