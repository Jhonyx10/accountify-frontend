<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

definePage({
  meta: {
    layout: 'default',
    title: 'Record Payment',
  },
})

const router = useRouter()
const route = useRoute()

// Capture ?bill_id from URL if navigating from a Bill detail page
const initialBillId = computed(() => {
  return route.query.bill_id ? Number(route.query.bill_id) : null
})

const form = ref({
  date: new Date().toISOString().split('T')[0],
  amount: null as number | null,
  account_id: null as number | null,
  vendor_id: null as number | null,
  bill_id: initialBillId.value,
  category_id: null as string | null,
  reference: `PAY-${Math.floor(1000 + Math.random() * 9000)}`,
  description: '',
  payment_method: 'Bank Transfer',
})

const loading = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
  positiveNumber: (value: number) => value > 0 || 'Must be greater than zero.',
}

// Mock Options
const bankAccounts = [
  { title: 'Chase Business (**** 1234)', value: 1, balance: 45250.00 },
  { title: 'Bank of America (**** 5678)', value: 2, balance: 12400.50 },
  { title: 'Stripe Account (acc_12...)', value: 3, balance: 5000.00 },
]

const vendors = [
  { title: 'Acme Cloud Hosting', value: 101 },
  { title: 'LexCorp Logistics', value: 102 },
  { title: 'Central City Supplies', value: 103 },
]

// Mock bills for a vendor. Normally fetched dynamically based on vendor_id selected
const bills = [
  { title: 'BILL-0042 ($3,450.00) - Acme Cloud', value: 1, vendor_id: 101, openAmount: 3450.00 },
  { title: 'BILL-0043 ($8,200.50) - LexCorp', value: 2, vendor_id: 102, openAmount: 8200.50 },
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

// Smart UI hints
const selectedBankAccountInfo = computed(() => {
  if (!form.value.account_id)
    return null

  return bankAccounts.find(a => a.value === form.value.account_id)
})

// Auto-populate amount if a bill is selected and amount is purely empty
const onBillChange = () => {
  if (form.value.bill_id) {
    const selectedBill = bills.find(b => b.value === form.value.bill_id)
    if (selectedBill && !form.value.amount) {
      form.value.amount = selectedBill.openAmount

      // Also sync vendor if not already set
      if (!form.value.vendor_id)
        form.value.vendor_id = selectedBill.vendor_id
    }
  }
}

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    loading.value = true
    try {
      // TODO: Replace with actual API call
      console.log('Submitting payment:', form.value)

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))

      router.push('/payments')
    }
    catch (error) {
      console.error('Error recording payment:', error)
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
          Record Payment
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Log an outgoing expense or pay an open bill
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/payments"
      >
        Back to Ledger
      </VBtn>
    </div>

    <!-- Form -->
    <VRow justify="center">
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
                  <div
                    v-if="selectedBankAccountInfo"
                    class="text-caption mt-1 d-flex align-center gap-1 text-medium-emphasis"
                  >
                    Available Balance: ₱{{ selectedBankAccountInfo.balance.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </div>
                </VCol>

                <!-- Relational Data & Matching -->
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
                    hint="Selecting a bill auto-fills the remaining amount due."
                    persistent-hint
                    @update:model-value="onBillChange"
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

                <!-- Metadata -->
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
                    to="/payments"
                    min-width="120"
                  >
                    Cancel
                  </VBtn>
                  <VBtn
                    type="submit"
                    color="primary"
                    size="large"
                    :loading="loading"
                    min-width="150"
                  >
                    Record Payment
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

<style scoped>
/* Scoped overrides to make the amount field stand out slightly */
:deep(.v-field__input) {
    font-size: 1.05rem;
}
</style>
