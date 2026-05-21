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
  category_id: null as number | null,
  reference: '',
  description: '',
  payment_method: 1,
})

const loadingForm = ref(true)
const loadingSubmit = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
  positiveNumber: (value: number) => value > 0 || 'Must be greater than zero.',
}

const bankAccounts = ref<any[]>([])
const vendors = ref<any[]>([])
const bills = ref<any[]>([])

const filteredBills = computed(() => {
  if (!form.value.vendor_id)
    return bills.value

  return bills.value.filter(b => b.vendor_id === form.value.vendor_id)
})

const categories = ref<any[]>([])

const paymentMethods = [
  { title: 'Bank Transfer', value: 1 },
  { title: 'Credit Card', value: 2 },
  { title: 'Cash', value: 3 },
  { title: 'Check', value: 4 },
  { title: 'Online Gateway', value: 5 },
]

const fetchPaymentData = async () => {
  try {
    loadingForm.value = true

    const paymentId = route.params.id

    const [banksRes, vendorsRes, billsRes, catRes] = await Promise.all([
      $api('/bank-accounts', { params: { per_page: 50 } }),
      $api('/venders', { params: { per_page: 50 } }),
      $api('/bills', { params: { per_page: 100 } }),
      $api('/categories?per_page=100'),
    ])

    bankAccounts.value = banksRes.data.map((acc: any) => ({
      title: `${acc.bank_name} - ${acc.holder_name}`,
      value: acc.id,
      balance: acc.opening_balance || 0,
    }))

    vendors.value = vendorsRes.data.map((v: any) => ({
      title: v.name,
      value: v.id,
    }))

    bills.value = billsRes.data.map((b: any) => ({
      title: `BILL-${String(b.bill_id).padStart(4, '0')} ($${b.amount}) - ${b.vender ? b.vender.name : 'Unknown'}`,
      value: b.id,
      vendor_id: b.vender_id,
      openAmount: b.amount,
    }))

    categories.value = (catRes.data || [])
      .filter((c: any) => c.type?.toLowerCase() === 'expense')
      .map((c: any) => ({
        title: c.name,
        value: c.id,
      }))

    const paymentRes = await $api(`/payments/${paymentId}`)
    const pay = paymentRes.data

    form.value = {
      date: pay.date ? pay.date.split('T')[0] : '',
      amount: Number(pay.amount),
      account_id: pay.account_id,
      vendor_id: pay.vendor_id,
      bill_id: pay.bill_id,
      category_id: pay.category_id,
      reference: pay.reference,
      description: pay.description,
      payment_method: pay.payment_method || 1,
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
      await $api(`/payments/${route.params.id}`, {
        method: 'PUT',
        body: form.value,
      })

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
      <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/payments">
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
                  <AppDateTimePicker v-model="form.date" label="Payment Date" :rules="[rules.required]" required />
                </VCol>

                <!-- Banking -->
                <VCol cols="12" md="6">
                  <VSelect v-model="form.account_id" :items="bankAccounts" label="Source Account"
                    :rules="[rules.required]" required prepend-inner-icon="tabler-building-bank" />
                </VCol>

                <!-- Relational Data -->
                <VCol cols="12" class="my-2">
                  <VDivider />
                </VCol>

                <VCol cols="12" md="6">
                  <VSelect v-model="form.vendor_id" :items="vendors" label="Vendor / Payee (Optional)" clearable
                    prepend-inner-icon="tabler-building-store" />
                </VCol>

                <VCol cols="12" md="6">
                  <VSelect v-model="form.bill_id" :items="filteredBills" label="Apply to Bill (Optional)" clearable />
                </VCol>

                <VCol cols="12" class="my-2">
                  <VDivider />
                </VCol>

                <VCol cols="12" md="6">
                  <VSelect v-model="form.category_id" :items="categories" label="Expense Category"
                    :rules="[rules.required]" required prepend-inner-icon="tabler-category" />
                </VCol>

                <VCol cols="12" md="6">
                  <VTextField v-model.number="form.amount" label="Amount Paid" type="number" prefix="₱" step="0.01"
                    :rules="[rules.required, rules.positiveNumber]" required class="text-error font-weight-bold" />
                </VCol>

                <VCol cols="12" md="6">
                  <VSelect v-model="form.payment_method" :items="paymentMethods" label="Payment Method"
                    :rules="[rules.required]" required />
                </VCol>

                <VCol cols="12" md="6">
                  <VTextField v-model="form.reference" label="Payment Reference / Check Number"
                    :rules="[rules.required]" required />
                </VCol>

                <VCol cols="12">
                  <VTextarea v-model="form.description" label="Description / Memo" rows="2"
                    placeholder="Details about this outbound payment..." />
                </VCol>

                <VCol cols="12" class="mt-4 d-flex justify-end gap-4">
                  <VBtn color="secondary" variant="tonal" size="large" :to="`/payments/${route.params.id}`"
                    min-width="120">
                    Cancel
                  </VBtn>
                  <VBtn type="submit" color="primary" size="large" :loading="loadingSubmit" min-width="150">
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
