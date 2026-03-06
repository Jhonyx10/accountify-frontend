<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Revenue',
  },
})

const router = useRouter()
const route = useRoute()

const form = ref({
  date: '',
  amount: null as number | null,
  account_id: null as number | null,
  customer_id: null as number | null,
  category_id: null as string | null,
  reference: '',
  description: '',
  payment_method: '',
})

const loadingForm = ref(true)
const loadingSubmit = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
  positiveNumber: (value: number) => value > 0 || 'Must be greater than zero.',
}

// Mock Options
const bankAccounts = [
  { title: 'Chase Business (**** 1234)', value: 1 },
  { title: 'Bank of America (**** 5678)', value: 2 },
  { title: 'Stripe Account (acc_12...)', value: 3 },
]

const customers = [
  { title: 'Wayne Enterprises', value: 101 },
  { title: 'Stark Industries', value: 102 },
  { title: 'Daily Planet', value: 103 },
]

const categories = [
  { title: 'Sales', value: 'Sales' },
  { title: 'Consulting', value: 'Consulting' },
  { title: 'Subscription', value: 'Subscription' },
  { title: 'Investments', value: 'Investments' },
  { title: 'Other', value: 'Other' },
]

const paymentMethods = ['Bank Transfer', 'Credit Card', 'Cash', 'Check', 'Online Gateway']

const fetchRevenueData = async () => {
  try {
    loadingForm.value = true

    const revenueId = route.params.id

    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 500))

    // Mock data population
    form.value = {
      date: '2024-03-22',
      amount: 4500.00,
      account_id: 1,
      customer_id: 101,
      category_id: 'Consulting',
      reference: 'INV-10022',
      description: 'Payment for Q1 strategic consulting sessions. Paid via wire transfer.',
      payment_method: 'Bank Transfer',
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
      // TODO: Replace with actual API call
      console.log('Submitting updated revenue:', form.value)

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))

      router.push(`/revenues/${route.params.id}`)
    }
    catch (error) {
      console.error('Error updating revenue:', error)
    }
    finally {
      loadingSubmit.value = false
    }
  }
}

onMounted(() => {
  fetchRevenueData()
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
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/revenues"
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
    <VRow
      v-else
      justify="center"
    >
      <VCol
        cols="12"
        md="10"
        lg="8"
      >
        <VCard>
          <VCardText class="pa-6">
            <VForm
              ref="formRef"
              @submit.prevent="submitForm"
            >
              <VRow>
                <VCol
                  cols="12"
                  md="6"
                >
                  <AppDateTimePicker
                    v-model="form.date"
                    label="Date of Receipt"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model.number="form.amount"
                    label="Amount Received"
                    type="number"
                    prefix="₱"
                    step="0.01"
                    :rules="[rules.required, rules.positiveNumber]"
                    required
                  />
                </VCol>

                <!-- Banking & Categorization -->
                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.account_id"
                    :items="bankAccounts"
                    label="Deposit Account"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-building-bank"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.category_id"
                    :items="categories"
                    label="Income Category"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-category"
                  />
                </VCol>

                <!-- Relational Data -->
                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.customer_id"
                    :items="customers"
                    label="Customer / Source (Optional)"
                    clearable
                    prepend-inner-icon="tabler-user"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.payment_method"
                    :items="paymentMethods"
                    label="Payment Method"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <!-- Metadata -->
                <VCol cols="12">
                  <VTextField
                    v-model="form.reference"
                    label="Reference / Receipt Number"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol cols="12">
                  <VTextarea
                    v-model="form.description"
                    label="Description / Memo"
                    rows="2"
                    placeholder="Details about this income..."
                  />
                </VCol>

                <VCol
                  cols="12"
                  class="mt-4 d-flex justify-end gap-4"
                >
                  <VBtn
                    color="secondary"
                    variant="tonal"
                    size="large"
                    :to="`/revenues/${route.params.id}`"
                    min-width="120"
                  >
                    Cancel
                  </VBtn>
                  <VBtn
                    type="submit"
                    color="primary"
                    size="large"
                    :loading="loadingSubmit"
                    min-width="150"
                  >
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
