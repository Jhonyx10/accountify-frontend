<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { $api } from '@/utils/api'
import { useSnackbar } from '@/composables/useSnackbar'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    layout: 'default',
    title: 'Create Retainer',
  },
})

const router = useRouter()
const { showSnackbar } = useSnackbar()

const form = ref({
  customer_id: null,
  issue_date: '',
  category_id: 1, // Fallback required category
  status: 0,
  notes: '',
})

interface LineItem {
  id: number
  description: string
  price: number
  tax_rate: number
}

const items = ref<LineItem[]>([
  { id: Date.now(), description: 'Retainer Fee', price: 0, tax_rate: 0 },
])

const loading = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || value === 0 || 'Required.',
}

const customers = ref<{ title: string; value: number }[]>([])
const taxes = ref<{ title: string; value: number }[]>([])

const fetchReferenceData = async () => {
  try {
    const [custRes, taxRes] = await Promise.all([
      $api('/customers?per_page=999'),
      $api('/taxes?per_page=999'),
    ])

    const cBody = custRes.data ?? custRes
    if (cBody.data) {
      customers.value = cBody.data.map((c: any) => ({
        title: c.name,
        value: c.id,
      }))
    }

    const tBody = taxRes.data ?? taxRes
    if (tBody.data) {
      taxes.value = tBody.data.map((t: any) => ({
        title: `${t.name} (${t.rate}%)`,
        value: Number.parseFloat(t.rate),
      }))
    }
  } catch (err) {
    console.error('Error fetching reference data:', err)
  }
}

onMounted(() => {
  fetchReferenceData()
})

const statuses = [
  { title: 'Draft', value: 0 },
  { title: 'Sent', value: 1 },
  { title: 'Accepted', value: 2 },
  { title: 'Declined', value: 3 },
]

// Add/Remove Item
const addItem = () => {
  items.value.push({
    id: Date.now(),
    description: '',
    price: 0,
    tax_rate: 0,
  })
}

const removeItem = (index: number) => {
  if (items.value.length > 1)
    items.value.splice(index, 1)
}

// Calculations
const subtotal = computed(() => {
  return items.value.reduce((acc, item) => acc + item.price, 0)
})

const totalTax = computed(() => {
  return items.value.reduce((acc, item) => {
    return acc + (item.price * (item.tax_rate / 100))
  }, 0)
})

const grandTotal = computed(() => {
  return subtotal.value + totalTax.value
})

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    if (items.value.some(i => !i.description || i.price <= 0)) {
      alert('Please ensure all line items have a description and valid price.')

      return
    }

    loading.value = true
    try {
      const payload = {
        ...form.value,
        category_id: form.value.category_id || 1, // required by backend
        status: form.value.status,
        items: items.value,
        subtotal: subtotal.value,
        total_tax: totalTax.value,
        grand_total: grandTotal.value,
      }

      await $api('/retainers', { method: 'POST', body: payload })

      showSnackbar('Retainer created successfully')
      router.push('/retainers')
    }
    catch (error: any) {
      console.error('Error creating retainer:', error)
      alert(error.response?.data?.message || 'Error creating retainer')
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
          Create Retainer
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Bill customers for advance payments
        </p>
      </div>
      <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/retainers">
        Back
      </VBtn>
    </div>

    <VForm ref="formRef" @submit.prevent="submitForm">
      <VRow>
        <!-- Top Section -->
        <VCol cols="12">
          <VCard title="Retainer Details">
            <VCardText>
              <VRow>
                <VCol cols="12" md="4">
                  <VSelect v-model="form.customer_id" :items="customers" label="Customer" placeholder="Select Customer"
                    :rules="[rules.required]" required />
                </VCol>
                <VCol cols="12" md="4">
                  <VSelect v-model="form.status" :items="statuses" item-title="title" item-value="value" label="Status"
                    :rules="[rules.required]" required />
                </VCol>
                <VCol cols="12" md="4">
                  <AppDateTimePicker v-model="form.issue_date" label="Issue Date" :rules="[rules.required]" required />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Line Items Section -->
        <VCol cols="12">
          <VCard title="Retainer Items">
            <VCardText>
              <div v-for="(item, index) in items" :key="item.id"
                class="d-flex flex-column mb-4 border rounded pa-4 bg-var-theme-background">
                <div class="d-flex justify-space-between align-center mb-3">
                  <span class="text-subtitle-1 font-weight-bold">Item #{{ index + 1 }}</span>
                  <VBtn icon="tabler-trash" variant="text" color="error" size="small" :disabled="items.length === 1"
                    @click="removeItem(index)" />
                </div>

                <VRow>
                  <VCol cols="12" md="4">
                    <VTextField v-model="item.description" label="Description" :rules="[rules.required]" />
                  </VCol>

                  <VCol cols="12" md="3">
                    <VTextField v-model.number="item.price" label="Amount" type="number" prefix="₱" min="0.01"
                      step="0.01" />
                  </VCol>

                  <VCol cols="12" md="3">
                    <VSelect v-model="item.tax_rate" :items="taxes" label="Tax" />
                  </VCol>

                  <VCol cols="12" md="2" class="d-flex align-center justify-end">
                    <span class="text-h6 font-weight-bold">
                      ₱{{ (item.price * (1 + (item.tax_rate / 100))).toFixed(2) }}
                    </span>
                  </VCol>
                </VRow>
              </div>

              <VBtn color="primary" variant="tonal" prepend-icon="tabler-plus" class="mt-2" @click="addItem">
                Add Row
              </VBtn>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Calculations & Notes -->
        <VCol cols="12" md="6">
          <VCard title="Additional Notes" class="h-100">
            <VCardText>
              <VTextarea v-model="form.notes" placeholder="Notes or terms and conditions for this retainer..." rows="5"
                hide-details />
            </VCardText>
          </VCard>
        </VCol>

        <VCol cols="12" md="6">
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
        <VCol cols="12" class="d-flex gap-4 mt-6">
          <VBtn type="submit" color="primary" size="large" :loading="loading">
            Save Retainer
          </VBtn>
          <VBtn color="secondary" variant="tonal" size="large" to="/retainers">
            Cancel
          </VBtn>
        </VCol>
      </VRow>
    </VForm>
  </div>
</template>
