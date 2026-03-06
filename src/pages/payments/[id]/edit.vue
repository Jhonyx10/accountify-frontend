<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Payment',
  },
})

const router = useRouter()
const route = useRoute()

const form = ref({
  date: '',
  amount: null as number | null,
  account_id: null as number | null,
  vendor_id: null as number | null,
  bill_id: null as number | null,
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

const vendors = [
  { title: 'Acme Cloud Hosting', value: 101 },
  { title: 'LexCorp Logistics', value: 102 },
  { title: 'Central City Supplies', value: 103 },
]

const bills = [
  { title: 'BILL-0042 ($3,450.00) - Acme Cloud', value: 1, vendor_id: 101 },
  { title: 'BILL-0043 ($8,200.50) - LexCorp', value: 2, vendor_id: 102 },
]

const filteredBills = computed(() => {
  if (!form.value.vendor_id)
    return bills

  return bills.filter(b => b.vendor_id === form.value.vendor_id)
})

const categories = [
  { title: 'Operating Expense', value: 'Operating Expense' },
  { title: 'Cost of Goods', value: 'Cost of Goods' },
  { title: 'Payroll', value: 'Payroll' },
  { title: 'Marketing', value: 'Marketing' },
  { title: 'Other', value: 'Other' },
]

const paymentMethods = ['Bank Transfer', 'Credit Card', 'Cash', 'Check', 'Online Gateway']

const fetchPaymentData = async () => {
  try {
    loadingForm.value = true

    const paymentId = route.params.id

    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 500))

    // Mock data population
    form.value = {
      date: '2024-03-24',
      amount: 3450.00,
      account_id: 1,
      vendor_id: 101,
      bill_id: 1,
      category_id: 'Operating Expense',
      reference: 'PAY-10022',
      description: 'Monthly hosting fee. Applied to invoice #BILL-0042.',
      payment_method: 'Bank Transfer',
    }
  }
  catch (error) {
    console.error('Error fetching payment data:', error)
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
      console.log('Submitting updated payment:', form.value)

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))

      router.push(`/payments/${route.params.id}`)
    }
    catch (error) {
      console.error('Error updating payment:', error)
    }
    finally {
      loadingSubmit.value = false
    }
  }
}

onMounted(() => {
  fetchPaymentData()
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Edit Payment
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Modify details of an outgoing transaction
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/payments"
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
                    label="Payment Date"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <!-- Banking -->
                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.account_id"
                    :items="bankAccounts"
                    label="Source Account"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-building-bank"
                  />
                </VCol>

                <!-- Relational Data -->
                <VCol
                  cols="12"
                  class="my-2"
                >
                  <VDivider />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.vendor_id"
                    :items="vendors"
                    label="Vendor / Payee (Optional)"
                    clearable
                    prepend-inner-icon="tabler-building-store"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.bill_id"
                    :items="filteredBills"
                    label="Apply to Bill (Optional)"
                    clearable
                  />
                </VCol>

                <VCol
                  cols="12"
                  class="my-2"
                >
                  <VDivider />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.category_id"
                    :items="categories"
                    label="Expense Category"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-category"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model.number="form.amount"
                    label="Amount Paid"
                    type="number"
                    prefix="₱"
                    step="0.01"
                    :rules="[rules.required, rules.positiveNumber]"
                    required
                    class="text-error font-weight-bold"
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

                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.reference"
                    label="Payment Reference / Check Number"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol cols="12">
                  <VTextarea
                    v-model="form.description"
                    label="Description / Memo"
                    rows="2"
                    placeholder="Details about this outbound payment..."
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
                    :to="`/payments/${route.params.id}`"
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
                    Update Payment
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
