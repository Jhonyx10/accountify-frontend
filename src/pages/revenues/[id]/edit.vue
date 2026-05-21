<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useModulePermission } from '@/plugins/casl/index'
import { $api } from '@/utils/api'
import { useSnackbar } from '@/composables/useSnackbar'

const { showSnackbar } = useSnackbar()

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Revenue',
  },
})

const router = useRouter()
const route = useRoute()
const { canManage } = useModulePermission()

const form = ref({
  date: '',
  amount: null as number | null,
  account_id: null as number | null,
  customer_id: null as number | null,
  category_id: null as number | null,
  reference: '',
  description: '',
  payment_method: 'Bank Transfer',
})

const loadingForm = ref(true)
const loadingSubmit = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
  positiveNumber: (value: number) => value > 0 || 'Must be greater than zero.',
}

const bankAccounts = ref<{ title: string; value: number }[]>([])
const customers = ref<{ title: string; value: number }[]>([])
const categories = ref<{ title: string; value: number }[]>([])
const paymentMethods = ['Bank Transfer', 'Credit Card', 'Cash', 'Check', 'Online Gateway']

const fetchData = async () => {
  try {
    const [banksData, customersData, categoriesData] = await Promise.all([
      $api('/bank-accounts'),
      $api('/customers'),
      $api('/categories', { params: { type: 'Income' } }),
    ])

    bankAccounts.value = (banksData.data || []).map((b: any) => ({
      title: `${b.bank_name} (${b.account_number})`,
      value: b.id,
    }))

    customers.value = (customersData.data || []).map((c: any) => ({
      title: c.name,
      value: c.id,
    }))

    categories.value = (categoriesData.data || []).map((c: any) => ({
      title: c.name,
      value: c.id,
    }))
  }
  catch (error) {
    console.error('Error fetching options:', error)
  }
}

const fetchRevenueData = async () => {
  try {
    loadingForm.value = true

    const revenueId = route.params.id
    const response = await $api(`/revenues/${revenueId}`)
    const data = response.data

    form.value = {
      date: data.date,
      amount: parseFloat(data.amount),
      account_id: data.account_id,
      customer_id: data.customer_id,
      category_id: data.category_id,
      reference: data.reference,
      description: data.description || '',
      payment_method: paymentMethods[data.payment_method - 1] || 'Bank Transfer',
    }
  }
  catch (error) {
    console.error('Error fetching revenue data:', error)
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
      const payload = {
        ...form.value,
        payment_method: paymentMethods.indexOf(form.value.payment_method) + 1,
      }

      await $api(`/revenues/${route.params.id}`, {
        method: 'PUT',
        body: payload,
      })

      showSnackbar('Revenue updated successfully!')
      router.push('/revenues')
    }
    catch (error) {
      console.error('Error updating revenue:', error)
    }
    finally {
      loadingSubmit.value = false
    }
  }
}

onMounted(async () => {
  await fetchData()
  await fetchRevenueData()
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Edit Revenue
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Modify details of an existing income receipt
        </p>
      </div>
      <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/revenues">
        Back
      </VBtn>
    </div>

    <!-- Skeleton -->
    <VRow v-if="loadingForm">
      <VCol cols="12" class="text-center">
        <VProgressCircular indeterminate color="primary" />
      </VCol>
    </VRow>

    <!-- Form -->
    <VRow v-else justify="center">
      <VCol cols="12" md="10" lg="8">
        <VCard>
          <VCardText class="pa-6">
            <VForm ref="formRef" @submit.prevent="submitForm">
              <VRow>
                <VCol cols="12" md="6">
                  <AppDateTimePicker v-model="form.date" label="Date of Receipt" :rules="[rules.required]" required />
                </VCol>

                <VCol cols="12" md="6">
                  <VTextField v-model.number="form.amount" label="Amount Received" type="number" prefix="₱" step="0.01"
                    :rules="[rules.required, rules.positiveNumber]" required />
                </VCol>

                <!-- Banking & Categorization -->
                <VCol cols="12" md="6">
                  <VSelect v-model="form.account_id" :items="bankAccounts" label="Deposit Account"
                    :rules="[rules.required]" required prepend-inner-icon="tabler-building-bank" />
                </VCol>

                <VCol cols="12" md="6">
                  <VSelect v-model="form.category_id" :items="categories" label="Income Category"
                    :rules="[rules.required]" required prepend-inner-icon="tabler-category" />
                </VCol>

                <!-- Relational Data -->
                <VCol cols="12" md="6">
                  <VSelect v-model="form.customer_id" :items="customers" label="Customer / Source (Optional)" clearable
                    prepend-inner-icon="tabler-user" />
                </VCol>

                <VCol cols="12" md="6">
                  <VSelect v-model="form.payment_method" :items="paymentMethods" label="Payment Method"
                    :rules="[rules.required]" required />
                </VCol>

                <!-- Metadata -->
                <VCol cols="12">
                  <VTextField v-model="form.reference" label="Reference / Receipt Number" :rules="[rules.required]"
                    required />
                </VCol>

                <VCol cols="12">
                  <VTextarea v-model="form.description" label="Description / Memo" rows="2"
                    placeholder="Details about this income..." />
                </VCol>

                <VCol cols="12" class="mt-4 d-flex justify-end gap-4">
                  <VBtn color="secondary" variant="tonal" size="large" :to="`/revenues/${route.params.id}`"
                    min-width="120">
                    Cancel
                  </VBtn>
                  <VBtn type="submit" color="primary" size="large" :loading="loadingSubmit"
                    :disabled="!canManage('revenues')" min-width="150">
                    Update Revenue
                  </VBtn>
                </VCol>
              </VRow>
            </VForm>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>
  </div>
</template>
