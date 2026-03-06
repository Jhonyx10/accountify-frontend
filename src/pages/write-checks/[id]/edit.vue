<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Check',
  },
})

const router = useRouter()
const route = useRoute()

// Dynamic accounts block type
interface AccountSplit {
  account_id: number | null
  amount: number | null
  description: string
}

const form = ref({
  bank_account_id: null as number | null,
  payee_id: null as number | null,
  transaction_date: '',
  check_date: '',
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

const loadingForm = ref(true)
const loadingSubmit = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
  positiveNumber: (value: number) => value > 0 || 'Must be greater than zero.',
}

// Mock Options
const bankAccounts = [
  { title: 'Chase Business (**** 1234)', value: 1, balance: 45250.00 },
  { title: 'Bank of America (**** 5678)', value: 2, balance: 12400.50 },
]

const payees = [
  { title: 'Acme Cloud Hosting', value: 101, defaultAddress: '123 Cloud Way\nSuite 4B\nSan Francisco, CA 94107' },
  { title: 'LexCorp Logistics', value: 102, defaultAddress: '400 Lex Blvd\nMetropolis, NY 10001' },
  { title: 'Central City Supplies', value: 103, defaultAddress: '800 Flash Ln\nCentral City, MO 64000' },
]

const expenseAccounts = [
  { title: '60000 - Operating Expense', value: 1 },
  { title: '61000 - Cost of Goods', value: 2 },
  { title: '62000 - Payroll', value: 3 },
  { title: '63000 - Marketing', value: 4 },
  { title: '69000 - Other', value: 5 },
]

// Smart UI hints
const selectedBankAccountInfo = computed(() => {
  if (!form.value.bank_account_id)
    return null

  return bankAccounts.find(a => a.value === form.value.bank_account_id)
})

// Auto pull address logic
const handlePayeeChange = () => {
  if (form.value.payee_id) {
    const payee = payees.find(p => p.value === form.value.payee_id)
    if (payee && !form.value.address)
      form.value.address = payee.defaultAddress
  }
}

// Splits Math
const totalSplitAmount = computed(() => {
  return form.value.splits.reduce((acc: number, split: AccountSplit) => acc + (Number(split.amount) || 0), 0)
})

const isBalanced = computed(() => {
  if (!form.value.amount)
    return true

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

const fetchCheckData = async () => {
  try {
    loadingForm.value = true

    const checkId = route.params.id

    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 500))

    // Mock data population
    form.value = {
      bank_account_id: 1,
      payee_id: 101, // Acme Cloud
      transaction_date: '2024-03-24',
      check_date: '2024-03-25',
      terms: 'Net 30',
      amount: 1500.00,
      amount_in_words: 'One thousand five hundred dollars and zero cents',
      address: '123 Cloud Way\nSuite 4B\nSan Francisco, CA 94107',
      check_number: '10045',
      description: 'Q1 server infrastructure payments',

      // Mocked splits matching amount
      splits: [
        { account_id: 1, amount: 1000.00, description: 'Core Hosting' },
        { account_id: 1, amount: 500.00, description: 'CDN Allocation' },
      ],
    }
  }
  catch (error) {
    console.error('Error fetching check data:', error)
  }
  finally {
    loadingForm.value = false
  }
}

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (!isBalanced.value) {
    alert('The check amount does not match the sum of your account distribution splits.')

    return
  }

  if (valid) {
    loadingSubmit.value = true
    try {
      // TODO: Replace with actual API call
      console.log('Submitting updated written check:', form.value)

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))

      router.push(`/write-checks/${route.params.id}`)
    }
    catch (error) {
      console.error('Error updating check:', error)
    }
    finally {
      loadingSubmit.value = false
    }
  }
}

onMounted(() => {
  fetchCheckData()
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Edit Check #{{ form.check_number }}
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Modify the records of an existing check
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        :to="`/write-checks/${route.params.id}`"
      >
        Back to Details
      </VBtn>
    </div>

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
              :loading="loadingSubmit"
              :disabled="!isBalanced && !!form.amount"
            >
              Save
            </VBtn>
            <VBtn
              color="secondary"
              variant="tonal"
              :to="`/write-checks/${route.params.id}`"
            >
              Cancel
            </VBtn>
          </div>
        </VForm>
      </VCol>
    </VRow>
  </div>
</template>
