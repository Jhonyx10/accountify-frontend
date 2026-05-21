<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { $api } from '@/utils/api'

definePage({
  meta: {
    layout: 'default',
    title: 'New Transfer',
  },
})

const router = useRouter()

interface BankAccount {
  id: number
  bank_name: string
  holder_name: string
  current_balance: number
}

const form = ref({
  from_account: null as number | null,
  to_account: null as number | null,
  amount: null as number | null,
  date: new Date().toISOString().split('T')[0],
  reference: `TRF-${Math.floor(10000 + Math.random() * 90000)}`,
  description: '',
  status: 'Completed',
})

const loading = ref(false)
const loadingAccounts = ref(true)
const formRef = ref()
const bankAccounts = ref<BankAccount[]>([])
const snackbar = ref({ show: false, text: '', color: 'error' })

const statusOptions = ['Completed', 'Pending', 'Failed']

const rules = {
  required: (value: any) => !!value || 'Required.',
  positiveNumber: (value: number) => value > 0 || 'Must be greater than zero.',
}

const bankAccountItems = computed(() =>
  bankAccounts.value.map(a => ({
    title: `${a.bank_name} – ${a.holder_name}`,
    value: a.id,
    balance: a.current_balance,
  })),
)

const isSameAccount = computed(() =>
  form.value.from_account
  && form.value.to_account
  && form.value.from_account === form.value.to_account,
)

const fromAccountBalance = computed(() => {
  if (!form.value.from_account)
    return null
  const acc = bankAccounts.value.find(a => a.id === form.value.from_account)

  return acc ? acc.current_balance : null
})

const fetchBankAccounts = async () => {
  try {
    loadingAccounts.value = true

    const res: any = await $api('/bank-accounts', { params: { per_page: -1 } })

    bankAccounts.value = res.data ?? []
  }
  catch (error) {
    console.error('Failed to load bank accounts:', error)
    snackbar.value = { show: true, text: 'Failed to load bank accounts', color: 'error' }
  }
  finally {
    loadingAccounts.value = false
  }
}

onMounted(fetchBankAccounts)

const submitForm = async () => {
  const { valid } = await formRef.value.validate()
  if (!valid || isSameAccount.value)
    return

  loading.value = true
  try {
    await $api('/transfers', {
      method: 'POST',
      body: {
        from_account: form.value.from_account,
        to_account: form.value.to_account,
        amount: form.value.amount,
        date: form.value.date,
        reference: form.value.reference,
        description: form.value.description,
        status: form.value.status,
      },
    })
    router.push('/transfers')
  }
  catch (error: any) {
    const errData = error?.data ?? error?.response?._data
    const errors = errData?.errors

    const msg = errors
      ? Object.values(errors).flat().join(', ')
      : errData?.message ?? 'Failed to create transfer.'

    snackbar.value = { show: true, text: msg, color: 'error' }
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          New Transfer
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Record money moved between your financial accounts
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/transfers"
      >
        Back to Transfers
      </VBtn>
    </div>

    <!-- Loading Accounts -->
    <VRow
      v-if="loadingAccounts"
      justify="center"
      class="py-8"
    >
      <VProgressCircular
        indeterminate
        color="primary"
      />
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
              <!-- Same Account Warning -->
              <VAlert
                v-if="isSameAccount"
                type="error"
                variant="tonal"
                class="mb-6"
                icon="tabler-alert-triangle"
              >
                The source and destination accounts cannot be the same.
              </VAlert>

              <VRow>
                <!-- Source Account -->
                <VCol
                  cols="12"
                  md="5"
                >
                  <VSelect
                    v-model="form.from_account"
                    :items="bankAccountItems"
                    label="From Account"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-arrow-up-right"
                  />
                  <div
                    v-if="fromAccountBalance !== null"
                    class="text-caption mt-1 d-flex align-center gap-1"
                    :class="form.amount && fromAccountBalance < (form.amount ?? 0) ? 'text-error' : 'text-medium-emphasis'"
                  >
                    <VIcon
                      icon="tabler-building-bank"
                      size="14"
                    />
                    Available Balance: ₱{{ fromAccountBalance.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </div>
                </VCol>

                <!-- Visual Arrow -->
                <VCol
                  cols="12"
                  md="2"
                  class="d-flex align-center justify-center"
                >
                  <VAvatar
                    color="secondary"
                    variant="tonal"
                    rounded
                  >
                    <VIcon
                      icon="tabler-arrows-right"
                      size="24"
                      class="d-none d-md-block"
                    />
                    <VIcon
                      icon="tabler-arrows-down"
                      size="24"
                      class="d-block d-md-none"
                    />
                  </VAvatar>
                </VCol>

                <!-- Destination Account -->
                <VCol
                  cols="12"
                  md="5"
                >
                  <VSelect
                    v-model="form.to_account"
                    :items="bankAccountItems"
                    label="To Account"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-arrow-down-left"
                  />
                </VCol>

                <VCol
                  cols="12"
                  class="my-2"
                >
                  <VDivider />
                </VCol>

                <!-- Amount -->
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model.number="form.amount"
                    label="Transfer Amount"
                    type="number"
                    prefix="₱"
                    step="0.01"
                    :rules="[rules.required, rules.positiveNumber]"
                    required
                  />
                </VCol>

                <!-- Date -->
                <VCol
                  cols="12"
                  sm="6"
                >
                  <VTextField
                    v-model="form.date"
                    label="Transfer Date"
                    type="date"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <!-- Reference -->
                <VCol
                  cols="12"
                  sm="6"
                >
                  <VTextField
                    v-model="form.reference"
                    label="Reference / Transaction ID"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <!-- Status -->
                <VCol
                  cols="12"
                  sm="6"
                >
                  <VSelect
                    v-model="form.status"
                    :items="statusOptions"
                    label="Status"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <!-- Description -->
                <VCol cols="12">
                  <VTextarea
                    v-model="form.description"
                    label="Description / Memo"
                    rows="2"
                    placeholder="E.g., Monthly internal funding move"
                  />
                </VCol>

                <!-- Actions -->
                <VCol
                  cols="12"
                  class="mt-4 d-flex justify-end gap-4"
                >
                  <VBtn
                    color="secondary"
                    variant="tonal"
                    size="large"
                    to="/transfers"
                    min-width="120"
                  >
                    Cancel
                  </VBtn>
                  <VBtn
                    type="submit"
                    color="primary"
                    size="large"
                    :loading="loading"
                    :disabled="!!isSameAccount"
                    min-width="150"
                  >
                    Record Transfer
                  </VBtn>
                </VCol>
              </VRow>
            </VForm>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <VSnackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      location="top right"
      timeout="4000"
    >
      {{ snackbar.text }}
    </VSnackbar>
  </div>
</template>
