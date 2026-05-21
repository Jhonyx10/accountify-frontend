<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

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
  payee_id: null as string | null,
  transaction_date: '',
  check_date: '',
  terms: 'Net 30',
  amount: null as number | null,
  amount_in_words: '',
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

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showMessage = (message: string) => {
  messageContent.value = message
  isMessageDialogVisible.value = true
}

const rules = {
  required: (value: any) => !!value || 'Required.',
  positiveNumber: (value: number) => value > 0 || 'Must be greater than zero.',
}

const bankAccounts = ref<{ title: string; value: number; balance: number }[]>([])
const payees = ref<{ title: string; value: string }[]>([])
const expenseAccounts = ref<{ title: string; value: number }[]>([])

const selectedBankAccountInfo = computed(() => {
  if (!form.value.bank_account_id)
    return null

  return bankAccounts.value.find((a: any) => a.value === form.value.bank_account_id)
})

const handlePayeeChange = () => { /* future enhancements */ }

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

    const [bankRes, vendorRes, customerRes, coaRes, checkRes] = await Promise.all([
      $api('/bank-accounts', { params: { per_page: 200 } }),
      $api('/venders', { params: { per_page: 200 } }),
      $api('/customers', { params: { per_page: 200 } }),
      $api('/chart-of-accounts', { params: { per_page: 200 } }),
      $api(`/write-checks/${route.params.id}`),
    ])

    bankAccounts.value = (bankRes.data || []).map((b: any) => ({
      title: `${b.bank_name} (**** ${String(b.account_number).slice(-4)})`,
      value: b.id,
      balance: Number.parseFloat(b.opening_balance) || 0,
    }))

    payees.value = [
      ...(vendorRes.data || []).map((v: any) => ({
        title: `${v.name} (Vendor)`,
        value: `1-${v.id}`,
      })),
      ...(customerRes.data || []).map((c: any) => ({
        title: `${c.name} (Customer)`,
        value: `2-${c.id}`,
      })),
    ]

    expenseAccounts.value = (coaRes.data || []).map((c: any) => ({
      title: `${c.code} - ${c.name}`,
      value: c.id,
    }))

    const data = checkRes.data ?? checkRes

    form.value = {
      bank_account_id: data.bank_account_id,
      payee_id: `${data.payee_type}-${data.payee_id}`,
      transaction_date: data.transaction_date,
      check_date: data.check_date,
      terms: data.terms ?? 'Net 30',
      amount: data.amount,
      amount_in_words: data.amount_in_words ?? '',
      check_number: data.check_number,
      description: data.description ?? '',
      splits: (data.items || []).map((i: any) => ({
        account_id: i.chart_of_account_id,
        amount: i.amount,
        description: i.description ?? '',
      })),
    }

    if (form.value.splits.length === 0)
      form.value.splits.push({ account_id: null, amount: null, description: '' })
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
    showMessage('The check amount does not match the sum of your account distribution splits.')
    return
  }

  if (valid && form.value.payee_id) {
    loadingSubmit.value = true
    try {
      const [pType, pId] = form.value.payee_id.split('-')

      await $api(`/write-checks/${route.params.id}`, {
        method: 'PUT',
        body: {
          bank_account_id: form.value.bank_account_id,
          payee_id: parseInt(pId),
          payee_type: parseInt(pType),
          date: form.value.check_date,
          reference: form.value.check_number,
          amount: form.value.amount,
          description: form.value.description,
          items: form.value.splits.map(s => ({
            chart_of_account_id: s.account_id,
            amount: s.amount,
            description: s.description || '',
          })),
        },
      })
      router.push(`/write-checks/${route.params.id}`)
    }
    catch (error: any) {
      console.error('Error updating check:', error)
      showMessage(error?.response?._data?.message || 'Failed to update check.')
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
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">Edit Check #{{ form.check_number }}</h2>
        <p class="text-body-2 text-medium-emphasis">Modify the records of an existing check</p>
      </div>
      <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" :to="`/write-checks/${route.params.id}`">
        Back to Details
      </VBtn>
    </div>

    <VRow v-if="loadingForm">
      <VCol cols="12" class="text-center">
        <VProgressCircular indeterminate color="primary" />
      </VCol>
    </VRow>

    <VRow v-else justify="center">
      <VCol cols="12" xl="10">
        <VForm ref="formRef" @submit.prevent="submitForm">
          <VCard class="mb-6">
            <VCardText class="pa-6">
              <VRow>
                <VCol cols="12" md="6">
                  <VSelect v-model="form.bank_account_id" :items="bankAccounts" label="Source Bank Account"
                    :rules="[rules.required]" prepend-inner-icon="tabler-building-bank" />
                </VCol>
                <VCol cols="12" md="6">
                  <VTextField v-model="form.check_number" label="Check Number" :rules="[rules.required]"
                    prepend-inner-icon="tabler-hash" />
                </VCol>
                <VCol cols="12" md="6">
                  <VSelect v-model="form.payee_id" :items="payees" label="Payee" :rules="[rules.required]"
                    prepend-inner-icon="tabler-user" />
                </VCol>
                <VCol cols="12" md="6">
                  <VTextField v-model.number="form.amount" label="Amount" type="number" step="0.01" prefix="₱"
                    :rules="[rules.required, rules.positiveNumber]" />
                </VCol>
                <VCol cols="12" md="4">
                  <AppDateTimePicker v-model="form.transaction_date" label="Transaction Date" :rules="[rules.required]"
                    prepend-inner-icon="tabler-calendar" />
                </VCol>
                <VCol cols="12" md="4">
                  <AppDateTimePicker v-model="form.check_date" label="Check Date" :rules="[rules.required]"
                    prepend-inner-icon="tabler-calendar" />
                </VCol>
                <VCol cols="12" md="4">
                  <VSelect v-model="form.terms" :items="['Due on Receipt', 'Net 15', 'Net 30', 'Net 60']" label="Terms"
                    prepend-inner-icon="tabler-file-invoice" />
                </VCol>
                <VCol cols="12">
                  <VTextField v-model="form.amount_in_words" label="Amount In Words (Optional)"
                    placeholder="Manual entry if needed" />
                </VCol>
                <VCol cols="12">
                  <VTextarea v-model="form.description" label="Description" placeholder="Description/Memo" rows="2" />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>

          <VCard class="mb-6">
            <VCardTitle class="d-flex justify-space-between align-center pa-4 bg-var-theme-background">
              <span class="text-subtitle-1 font-weight-bold">Account Distributions</span>
              <VBtn color="primary" variant="tonal" prepend-icon="tabler-plus" @click="addSplitRow">Add Accounts</VBtn>
            </VCardTitle>
            <VDivider />
            <VCardText class="pa-0">
              <div class="split-table-header d-flex bg-var-theme-surface px-6 py-3 border-b">
                <div class="font-weight-bold text-uppercase text-caption flex-grow-1" style="flex-basis: 40%">ACCOUNT
                </div>
                <div class="font-weight-bold text-uppercase text-caption ml-4" style="flex-basis: 20%">AMOUNT</div>
                <div class="font-weight-bold text-uppercase text-caption ml-4 flex-grow-1" style="flex-basis: 35%">
                  DESCRIPTION</div>
                <div style="flex-basis: 5%" />
              </div>
              <div v-for="(split, index) in form.splits" :key="index"
                class="d-flex px-6 py-4 border-b align-start bg-white">
                <div class="flex-grow-1" style="flex-basis: 40%">
                  <VSelect v-model="split.account_id" :items="expenseAccounts" placeholder="--" density="compact"
                    hide-details variant="outlined" />
                </div>
                <div class="ml-4" style="flex-basis: 20%">
                  <VTextField v-model.number="split.amount" type="number" step="0.01" placeholder="0.00"
                    density="compact" hide-details variant="outlined" />
                </div>
                <div class="ml-4 flex-grow-1" style="flex-basis: 35%">
                  <VTextField v-model="split.description" placeholder="Description" density="compact" hide-details
                    variant="outlined" />
                </div>
                <div class="ml-2 d-flex justify-center" style="flex-basis: 5%">
                  <VBtn icon="tabler-trash" color="error" variant="text" size="small"
                    :disabled="form.splits.length === 1" @click="removeSplitRow(index)" />
                </div>
              </div>
              <div class="px-6 py-4 bg-var-theme-surface d-flex justify-end align-center gap-4">
                <div class="text-body-2 font-weight-medium text-medium-emphasis">Total Distribution:</div>
                <div class="text-h6 font-weight-bold" :class="isBalanced ? 'text-success' : 'text-error'">
                  ₱{{ totalSplitAmount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                </div>
              </div>
            </VCardText>
          </VCard>

          <div class="d-flex justify-end gap-4 mt-6">
            <VBtn type="submit" color="primary" :loading="loadingSubmit">Save Changes</VBtn>
            <VBtn color="secondary" variant="tonal" :to="`/write-checks/${route.params.id}`">Cancel</VBtn>
          </div>
        </VForm>
      </VCol>
    </VRow>

    <MessageDialog v-model:is-dialog-visible="isMessageDialogVisible" :message="messageContent" color="error"
      icon="tabler-alert-circle" />
  </div>
</template>
