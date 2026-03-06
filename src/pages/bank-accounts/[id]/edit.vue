<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Bank Account',
  },
})

const router = useRouter()
const route = useRoute()

const form = ref({
  bank_name: '',
  holder_name: '',
  account_number: '',
  initial_balance: 0.00,
  contact_number: '',
  bank_address: '',
  status: 'Active',
})

const loadingForm = ref(true)
const loadingSubmit = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
  numeric: (value: any) => /^-?\d+(\.\d{1,2})?$/.test(value) || 'Must be a valid amount.',
}

const statusOptions = ['Active', 'Inactive']

const fetchAccountData = async () => {
  try {
    loadingForm.value = true

    const accountId = route.params.id

    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 500))

    // Mock data population
    form.value = {
      bank_name: 'Chase Business',
      holder_name: 'Acme Corporation',
      account_number: '**** **** **** 1234',
      initial_balance: 5000.00,
      contact_number: '1-800-CHASE-BIZ',
      bank_address: '123 Wall St, NY, NY 10005',
      status: 'Active',
    }
  }
  catch (error) {
    console.error('Error fetching account data:', error)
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
      // TODO: Replace with actual API call
      console.log('Submitting updated bank account:', form.value)

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))

      router.push(`/bank-accounts/${route.params.id}`)
    }
    catch (error) {
      console.error('Error updating account:', error)
    }
    finally {
      loadingSubmit.value = false
    }
  }
}

onMounted(() => {
  fetchAccountData()
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Edit Bank Account
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Update institutional and contact details
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/bank-accounts"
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
        md="8"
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
                  <VTextField
                    v-model="form.bank_name"
                    label="Bank Name"
                    placeholder="e.g. Chase Bank"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.holder_name"
                    label="Account Holder Name"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol cols="12">
                  <VTextField
                    v-model="form.account_number"
                    label="Account Number / IBAN"
                    placeholder="**** **** **** 1234"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  sm="6"
                >
                  <VTextField
                    v-model.number="form.initial_balance"
                    label="Initial Opening Balance"
                    type="number"
                    prefix="₱"
                    step="0.01"
                    :rules="[rules.required, rules.numeric]"
                    hint="Changing this will affect historical balance calculations."
                    persistent-hint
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
                    label="Account Status"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.contact_number"
                    label="Bank Contact / Phone"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextarea
                    v-model="form.bank_address"
                    label="Branch Address"
                    rows="2"
                    placeholder="Format: Street, City, ZIP"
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
                    :to="`/bank-accounts/${route.params.id}`"
                  >
                    Cancel
                  </VBtn>
                  <VBtn
                    type="submit"
                    color="primary"
                    size="large"
                    :loading="loadingSubmit"
                  >
                    Save Changes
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
