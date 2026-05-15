<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'

definePage({
  meta: {
    layout: 'default',
    title: 'Record Payment',
  },
})

const router = useRouter()
const route = useRoute()

const initialBillId = computed(() => {
  return route.query.bill_id ? Number(route.query.bill_id) : null
})

const form = ref({
  date: new Date().toISOString().split('T')[0],
  amount: null as number | null,
  account_id: null as number | null,
  vendor_id: null as number | null,
  bill_id: initialBillId.value,
  category_id: null as number | null,
  reference: `PAY-${Math.floor(1000 + Math.random() * 9000)}`,
  description: '',
  payment_method: 1, // Defaulting to integer logic if backend wants ID
})

const loading = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
  positiveNumber: (value: number) => value > 0 || 'Must be greater than zero.',
}

const bankAccounts = ref<any[]>([])
const vendors = ref<any[]>([])
const bills = ref<any[]>([])
const categories = ref<any[]>([])

const paymentMethods = [
  { title: 'Bank Transfer', value: 1 },
  { title: 'Credit Card', value: 2 },
  { title: 'Cash', value: 3 },
  { title: 'Check', value: 4 },
  { title: 'Online Gateway', value: 5 }
]

const fetchOptions = async () => {
    try {
        const [banksRes, vendorsRes, billsRes, catRes] = await Promise.all([
            $api('/bank-accounts', { params: { per_page: 50 } }),
            $api('/venders', { params: { per_page: 50 } }),
            $api('/bills', { params: { per_page: 100 } }),
            $api('/product-categories?type=Expense', { params: { per_page: 50 } }),
        ])

        bankAccounts.value = banksRes.data.map((acc: any) => ({
            title: `${acc.bank_name} - ${acc.holder_name}`,
            value: acc.id,
            balance: acc.opening_balance || 0
        }))

        vendors.value = vendorsRes.data.map((v: any) => ({
            title: v.name,
            value: v.id
        }))

        bills.value = billsRes.data.map((b: any) => ({
            title: `BILL-${String(b.bill_id).padStart(4, '0')} ($${b.amount}) - ` + (b.vender ? b.vender.name : 'Unknown'),
            value: b.id,
            vendor_id: b.vender_id,
            openAmount: b.amount // Ideally we get remaining amount but fallback to total
        }))

        categories.value = catRes.data.map((c: any) => ({
            title: c.name,
            value: c.id
        }))
    } catch(e) {
        console.error('Error fetching context options:', e)
    }
}

onMounted(() => {
    fetchOptions()
})

const filteredBills = computed(() => {
  if (!form.value.vendor_id) return bills.value

  return bills.value.filter(b => b.vendor_id === form.value.vendor_id)
})

const selectedBankAccountInfo = computed(() => {
  if (!form.value.account_id) return null
  return bankAccounts.value.find(a => a.value === form.value.account_id)
})

const onBillChange = () => {
  if (form.value.bill_id) {
    const selectedBill = bills.value.find(b => b.value === form.value.bill_id)
    if (selectedBill && !form.value.amount) {
      form.value.amount = selectedBill.openAmount

      if (!form.value.vendor_id) {
        form.value.vendor_id = selectedBill.vendor_id
      }
    }
  }
}

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    loading.value = true
    try {
      await $api('/payments', {
         method: 'POST',
         body: form.value
      })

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
