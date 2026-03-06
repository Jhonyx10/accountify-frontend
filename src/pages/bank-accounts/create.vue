<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

definePage({
  meta: {
    layout: 'default',
    title: 'Add Bank Account',
  },
})

const router = useRouter()

const form = ref({
  bank_name: '',
  holder_name: '',
  account_number: '',
  initial_balance: 0.00,
  contact_number: '',
  bank_address: '',
  status: 'Active',
})

const loading = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
  numeric: (value: any) => /^-?\d+(\.\d{1,2})?$/.test(value) || 'Must be a valid amount.',
}

const statusOptions = ['Active', 'Inactive']

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    loading.value = true
    try {
      // TODO: Replace with actual API call
      console.log('Submitting bank account:', form.value)

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))

      // Navigate back
      router.push('/bank-accounts')
    }
    catch (error) {
      console.error('Error creating bank account:', error)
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
          Add Bank Account
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Register a new financial institution connection
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/bank-accounts"
      >
        Back to Accounts
      </VBtn>
    </div>

    <!-- Form -->
    <VRow justify="center">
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
                    hint="Set to 0 if integrating for the first time with an empty account."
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
                  class="mt-4"
                >
                  <VBtn
                    type="submit"
                    color="primary"
                    size="large"
                    :loading="loading"
                    block
                  >
                    Create Account Info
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
