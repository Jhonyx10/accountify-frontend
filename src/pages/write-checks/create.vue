<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { $api } from '@/utils/api'

definePage({
  meta: {
    layout: 'default',
    title: 'Write Check',
  },
})

const router = useRouter()

// Dynamic accounts block type
interface AccountSplit {
  account_id: number | null
  amount: number | null
  description: string
}

const form = ref({
  bank_account_id: null as number | null,
  payee_id: null as number | null,
  transaction_date: new Date().toISOString().split('T')[0],
  check_date: new Date().toISOString().split('T')[0],
  terms: 'Net 30',
  amount: null as number | null,
  amount_in_words: '',
  address: '',
  check_number: '',
  description: '',

  // Replacing single category with multiple split distributions
  splits: [
    { account_id: null, amount: null, description: '' },
  ] as AccountSplit[],
})

const loading = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
  positiveNumber: (value: number) => value > 0 || 'Must be greater than zero.',
}

const bankAccounts = ref<{ title: string; value: number; balance: number }[]>([])
const payees = ref<{ title: string; value: number }[]>([])
const expenseAccounts = ref<{ title: string; value: number }[]>([])

onMounted(async () => {
  try {
    const [bankRes, vendorRes, coaRes] = await Promise.all([
      $api('/bank-accounts', { params: { per_page: 200 } }),
      $api('/venders', { params: { per_page: 200 } }),
      $api('/chart-of-accounts', { params: { per_page: 200 } }),
    ])
    bankAccounts.value = (bankRes.data || []).map((b: any) => ({
      title: `${b.bank_name} (**** ${String(b.account_number).slice(-4)})`,
      value: b.id,
      balance: parseFloat(b.opening_balance) || 0,
    }))
    payees.value = (vendorRes.data || []).map((v: any) => ({
      title: v.name,
      value: v.id,
    }))
    expenseAccounts.value = (coaRes.data || []).map((c: any) => ({
      title: `${c.code} - ${c.name}`,
      value: c.id,
    }))
  }
  catch (e) {
    console.error('Failed to load form data:', e)
  }
})

const selectedBankAccountInfo = computed(() => {
  if (!form.value.bank_account_id)
    return null
  return bankAccounts.value.find((a: any) => a.value === form.value.bank_account_id)
})

const handlePayeeChange = () => { /* address no longer auto-filled from mock */ }

// Splits Math
const totalSplitAmount = computed(() => {
  return form.value.splits.reduce((acc: number, split: AccountSplit) => acc + (Number(split.amount) || 0), 0)
})

const isBalanced = computed(() => {
  if (!form.value.amount)
    return true // Don't show generic error if root is empty
  // Use a small epsilon to safeguard against floats
  return Math.abs(Number(form.value.amount) - totalSplitAmount.value) < 0.01
})

const balanceDifference = computed(() => {
  return (Number(form.value.amount) || 0) - totalSplitAmount.value
})

const addSplitRow = () => {
  form.value.splits.push({ account_id: null, amount: balanceDifference.value > 0 ? balanceDifference.value : null, description: '' })
}

const removeSplitRow = (index: number) => {
  if (form.value.splits.length > 1)
    form.value.splits.splice(index, 1)
}

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (!isBalanced.value) {
    alert('The check amount does not match the sum of your account distribution splits.')

    return
  }

  if (valid) {
    loading.value = true
    try {
      const payload = {
        bank_account_id: form.value.bank_account_id,
        payee_id: form.value.payee_id,
        payee_type: 0,
        date: form.value.check_date,
        reference: form.value.check_number,
        amount: form.value.amount,
        description: form.value.description,
        items: form.value.splits.map(s => ({
          chart_of_account_id: s.account_id,
          amount: s.amount,
          description: s.description || '',
        })),
      }

      await $api('/write-checks', {
        method: 'POST',
        body: payload,
      })

      router.push('/write-checks')
    }
    catch (error) {
      console.error('Error writing check:', error)
      alert('Failed to write check. Ensure all required fields are filled.')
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
          Write Check
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Record a paper check for drawing funds against a bank account
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/write-checks"
      >
        Back to Ledger
      </VBtn>
    </div>

    <!-- Form -->
    <VRow justify="center">
      <VCol
        cols="12"
        xl="10"
      >
        <VForm
          ref="formRef"
          @submit.prevent="submitForm"
        >
          <!-- General Information -->
          <VCard class="mb-6">
            <VCardText class="pa-6">
              <VRow>
                <!-- Row 1 -->
                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.bank_account_id"
                    :items="bankAccounts"
                    label="Source Bank Account"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-building-bank"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.check_number"
                    label="Check Number"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-hash"
                  />
                </VCol>

                <!-- Row 2 -->
                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.payee_id"
                    :items="payees"
                    label="Payee"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-user"
                    @update:model-value="handlePayeeChange"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model.number="form.amount"
                    label="Amount"
                    type="number"
                    step="0.01"
                    prefix="₱"
                    :rules="[rules.required, rules.positiveNumber]"
                    required
                  />
                </VCol>

                <!-- Row 3 -->
                <VCol
                  cols="12"
                  md="4"
                >
                  <AppDateTimePicker
                    v-model="form.transaction_date"
                    label="Transaction Date"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-calendar"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="4"
                >
                  <AppDateTimePicker
                    v-model="form.check_date"
                    label="Check Date"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-calendar"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="4"
                >
                  <VSelect
                    v-model="form.terms"
                    :items="['Due on Receipt', 'Net 15', 'Net 30', 'Net 60']"
                    label="Terms"
                    prepend-inner-icon="tabler-file-invoice"
                  />
                </VCol>

                <!-- Row 4 -->
                <VCol cols="12">
                  <VTextField
                    v-model="form.amount_in_words"
                    label="Amount In Words"
                    placeholder="Zero dollars and zero cents"
                  />
                </VCol>

                <VCol cols="12">
                  <VTextarea
                    v-model="form.address"
                    label="Address"
                    placeholder="Vendor receiving address"
                    rows="2"
                  />
                </VCol>

                <VCol cols="12">
                  <VTextarea
                    v-model="form.description"
                    label="Description"
                    placeholder="Description/Memo"
                    rows="2"
                  />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>

          <!-- Bottom Accounting Grid -->
          <VCard class="mb-6">
            <VCardTitle class="d-flex justify-space-between align-center pa-4 bg-var-theme-background">
              <span class="text-subtitle-1 font-weight-bold">Account Distributions</span>
              <VBtn
                color="primary"
                variant="tonal"
                prepend-icon="tabler-plus"
                @click="addSplitRow"
              >
                Add Accounts
              </VBtn>
            </VCardTitle>

            <VDivider />

            <VCardText class="pa-0">
              <div class="split-table-header d-flex bg-var-theme-surface px-6 py-3 border-b">
                <div
                  class="font-weight-bold text-uppercase text-caption flex-grow-1"
                  style="flex-basis: 40%"
                >
                  ACCOUNT
                </div>
                <div
                  class="font-weight-bold text-uppercase text-caption ml-4"
                  style="flex-basis: 20%"
                >
                  AMOUNT
                </div>
                <div
                  class="font-weight-bold text-uppercase text-caption ml-4 flex-grow-1"
                  style="flex-basis: 35%"
                >
                  DESCRIPTION
                </div>
                <div style="flex-basis: 5%" />
              </div>

              <div
                v-for="(split, index) in form.splits"
                :key="index"
                class="d-flex px-6 py-4 border-b align-start bg-white"
              >
                <!-- Account Select -->
                <div
                  class="flex-grow-1"
                  style="flex-basis: 40%"
                >
                  <VSelect
                    v-model="split.account_id"
                    :items="expenseAccounts"
                    placeholder="--"
                    density="compact"
                    hide-details
                    variant="outlined"
                  />
                </div>

                <!-- Amount -->
                <div
                  class="ml-4"
                  style="flex-basis: 20%"
                >
                  <VTextField
                    v-model.number="split.amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    density="compact"
                    hide-details
                    variant="outlined"
                  />
                </div>

                <!-- Line Description -->
                <div
                  class="ml-4 flex-grow-1"
                  style="flex-basis: 35%"
                >
                  <VTextField
                    v-model="split.description"
                    placeholder="Description"
                    density="compact"
                    hide-details
                    variant="outlined"
                  />
                </div>

                <!-- Delete Row Action -->
                <div
                  class="ml-2 d-flex justify-center"
                  style="flex-basis: 5%"
                >
                  <VBtn
                    icon="tabler-trash"
                    color="error"
                    variant="text"
                    size="small"
                    :disabled="form.splits.length === 1"
                    @click="removeSplitRow(index)"
                  />
                </div>
              </div>

              <div class="px-6 py-4 bg-var-theme-surface d-flex justify-end align-center gap-4">
                <div class="text-body-2 font-weight-medium text-medium-emphasis">
                  Total Distribution:
                </div>
                <div
                  class="text-h6 font-weight-bold"
                  :class="isBalanced ? 'text-success' : 'text-error'"
                >
                  ₱{{ totalSplitAmount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                </div>
              </div>

              <!-- Balance Error Warning -->
              <VAlert
                v-if="!isBalanced && form.amount"
                color="error"
                variant="tonal"
                class="ma-4"
                icon="tabler-alert-triangle"
              >
                The total distribution (₱{{ totalSplitAmount.toLocaleString('en-PH', {
                  minimumFractionDigits: 2,
                }) }})
                does not match the check amount (₱{{ (Number(form.amount) || 0).toLocaleString('en-PH',
                                                                                               { minimumFractionDigits: 2 }) }}).
                Difference: <strong>{{ balanceDifference > 0 ? '+' : '' }}${{
                  balanceDifference.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</strong>
              </VAlert>
            </VCardText>
          </VCard>

          <div class="d-flex justify-end gap-4 mt-6">
            <VBtn
              type="submit"
              color="primary"
              :loading="loading"
              :disabled="!isBalanced && !!form.amount"
            >
              Save
            </VBtn>
            <VBtn
              color="secondary"
              variant="tonal"
              to="/write-checks"
            >
              Cancel
            </VBtn>
          </div>
        </VForm>
      </VCol>
    </VRow>
  </div>
</template>
