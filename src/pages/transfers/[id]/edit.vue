<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Transfer',
  },
})

const router = useRouter()
const route = useRoute()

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
  date: '',
  reference: '',
  description: '',
  status: 'Completed',
})

const loadingForm = ref(true)
const loadingSubmit = ref(false)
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
  })),
)

const isSameAccount = computed(() =>
  form.value.from_account
  && form.value.to_account
  && form.value.from_account === form.value.to_account,
)

const fetchBankAccounts = async () => {
  try {
    loadingAccounts.value = true

    const res: any = await $api('/bank-accounts', { params: { per_page: -1 } })

    bankAccounts.value = res.data ?? []
  }
  catch (error) {
    snackbar.value = { show: true, text: 'Failed to load bank accounts', color: 'error' }
  }
  finally {
    loadingAccounts.value = false
  }
}

const fetchTransferData = async () => {
  try {
    loadingForm.value = true

    const res: any = await $api(`/transfers/${route.params.id}`)
    const t = res.data ?? res

    form.value = {
      from_account: t.from_account,
      to_account: t.to_account,
      amount: t.amount,
      date: t.date,
      reference: t.reference ?? '',
      description: t.description ?? '',
      status: t.status ?? 'Completed',
    }
  }
  catch (error) {
    snackbar.value = { show: true, text: 'Failed to load transfer data', color: 'error' }
  }
  finally {
    loadingForm.value = false
  }
}

onMounted(async () => {
  await Promise.all([fetchBankAccounts(), fetchTransferData()])
})

const submitForm = async () => {
  const { valid } = await formRef.value.validate()
  if (!valid || isSameAccount.value)
    return

  loadingSubmit.value = true
  try {
    await $api(`/transfers/${route.params.id}`, {
      method: 'PUT',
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
    router.push(`/transfers/${route.params.id}`)
  }
  catch (error: any) {
    const errData = error?.data ?? error?.response?._data
    const errors = errData?.errors

    const msg = errors
      ? Object.values(errors).flat().join(', ')
      : errData?.message ?? 'Failed to update transfer.'

    snackbar.value = { show: true, text: msg, color: 'error' }
  }
  finally {
    loadingSubmit.value = false
  }
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Edit Transfer
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Modify details of an existing transfer record
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/transfers"
      >
        Back
      </VBtn>
    </div>

    <!-- Loading -->
    <VRow
      v-if="loadingForm || loadingAccounts"
      justify="center"
      class="py-10"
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
                    :to="`/transfers/${route.params.id}`"
                    min-width="120"
                  >
                    Cancel
                  </VBtn>
                  <VBtn
                    type="submit"
                    color="primary"
                    size="large"
                    :loading="loadingSubmit"
                    :disabled="!!isSameAccount"
                    min-width="150"
                  >
                    Update Transfer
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
