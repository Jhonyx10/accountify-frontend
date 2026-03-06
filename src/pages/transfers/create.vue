<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

definePage({
  meta: {
    layout: 'default',
    title: 'New Transfer',
  },
})

const router = useRouter()

const form = ref({
  from_account_id: null as number | null,
  to_account_id: null as number | null,
  amount: null as number | null,
  date: new Date().toISOString().split('T')[0],
  reference: `TRF-${Math.floor(10000 + Math.random() * 90000)}`,
  description: '',
  status: 'Completed', // Default assumed behavior for internal transfer logs
})

const loading = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
  positiveNumber: (value: number) => value > 0 || 'Must be greater than zero.',
}

// Mock Options for Accounts
const bankAccounts = [
  { title: 'Chase Business (**** 1234)', value: 1, balance: 45250.00 },
  { title: 'Bank of America (**** 5678)', value: 2, balance: 12400.50 },
  { title: 'Stripe Account (acc_12...)', value: 3, balance: 5000.00 },
]

const statusOptions = ['Completed', 'Pending', 'Failed']

// Dynamic warning if trying to transfer from/to the same account
const isSameAccount = computed(() => {
  return form.value.from_account_id
        && form.value.to_account_id
        && form.value.from_account_id === form.value.to_account_id
})

// Quick lookup to see the balance of the 'From' account to warn if amount exceeds balance
const fromAccountBalance = computed(() => {
  if (!form.value.from_account_id)
    return null
  const account = bankAccounts.find(a => a.value === form.value.from_account_id)

  return account ? account.balance : null
})

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid && !isSameAccount.value) {
    loading.value = true
    try {
      // TODO: Replace with actual API call
      console.log('Submitting transfer:', form.value)

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))

      router.push('/transfers')
    }
    catch (error) {
      console.error('Error creating transfer:', error)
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
              <!-- Warning Banner -->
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
                    v-model="form.from_account_id"
                    :items="bankAccounts"
                    label="From Account"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-arrow-up-right"
                  />
                  <div
                    v-if="fromAccountBalance !== null"
                    class="text-caption mt-1 d-flex align-center gap-1"
                    :class="form.amount && fromAccountBalance < form.amount ? 'text-error' : 'text-medium-emphasis'"
                  >
                    <VIcon
                      icon="tabler-building-bank"
                      size="14"
                    />
                    Available Balance: ₱{{ fromAccountBalance.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </div>
                </VCol>

                <!-- Visual Separator Icon -->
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
                    v-model="form.to_account_id"
                    :items="bankAccounts"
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

                <!-- Amount & Date -->
                <VCol
                  cols="12"
                  md="6"
                >
                  <AppDateTimePicker
                    v-model.number="form.amount"
                    label="Transfer Amount"
                    type="number"
                    prefix="₱"
                    step="0.01"
                    :rules="[rules.required, rules.positiveNumber]"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  sm="6"
                >
                  <VTextField
                    v-model="form.date"
                    label="Transfer Date"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <!-- Metadata -->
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

                <VCol cols="12">
                  <VTextarea
                    v-model="form.description"
                    label="Description / Memo"
                    rows="2"
                    placeholder="E.g., Monthly internal funding move"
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
                    :disabled="isSameAccount"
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
  </div>
</template>
