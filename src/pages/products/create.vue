<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import CustomFieldsForm from '@/components/CustomFieldsForm.vue'

definePage({
  meta: {
    layout: 'default',
    title: 'Create Item',
  },
})

const router = useRouter()

const form = ref({
  name: '',
  sku: '',
  type: 'Product', // Default to Product
  sale_price: null as number | null,
  purchase_price: null as number | null,
  tax_rate: 0,
  category: '',
  unit: '',
  description: '',
  custom_fields: {},
})

const loading = ref(false)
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

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    loading.value = true
    try {
      const payload = { ...form.value }

      // If it's a service, perhaps clear out purchase_price logic depending on business rules,
      // but we will keep it simple and just send what's in the form.

      // TODO: Replace with actual API call
      console.log('Submitting new item:', payload)

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))

      router.push('/products')
    }
    catch (error) {
      console.error('Error creating product/service:', error)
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
          Create Item
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Add a new product or service to your catalogue
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/products"
      >
        Back to Items
      </VBtn>
    </div>

    <!-- Form -->
    <VForm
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
                  :loading="loading"
                >
                  Save Item
                </VBtn>
                <VBtn
                  color="secondary"
                  variant="tonal"
                  block
                  size="large"
                  class="mt-4"
                  to="/products"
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
