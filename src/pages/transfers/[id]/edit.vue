<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Transfer',
  },
})

const router = useRouter()
const route = useRoute()

const form = ref({
  from_account_id: null as number | null,
  to_account_id: null as number | null,
  amount: null as number | null,
  date: '',
  reference: '',
  description: '',
  status: 'Completed',
})

const loadingForm = ref(true)
const loadingSubmit = ref(false)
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

const isSameAccount = computed(() => {
  return form.value.from_account_id
        && form.value.to_account_id
        && form.value.from_account_id === form.value.to_account_id
})

const fetchTransferData = async () => {
  try {
    loadingForm.value = true

    const transferId = route.params.id

    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 500))

    // Mock data population
    form.value = {
      from_account_id: 3, // Stripe
      to_account_id: 1, // Chase
      amount: 5200.00,
      date: '2024-03-22',
      reference: 'TRF-10022',
      description: 'Weekly automated payout sweep from Stripe gateway to operational checking.',
      status: 'Completed',
    }
  }
  catch (error) {
    console.error('Error fetching transfer data:', error)
  }
  finally {
    loadingForm.value = false
  }
}

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid && !isSameAccount.value) {
    loadingSubmit.value = true
    try {
      // TODO: Replace with actual API call
      console.log('Submitting updated transfer:', form.value)

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))

      router.push(`/transfers/${route.params.id}`)
    }
    catch (error) {
      console.error('Error updating transfer:', error)
    }
    finally {
      loadingSubmit.value = false
    }
  }
}

onMounted(() => {
  fetchTransferData()
})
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
                    :disabled="isSameAccount"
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
  </div>
</template>
