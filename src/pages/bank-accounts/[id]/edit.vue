<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'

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
  chart_account_id: null as number | null,
  opening_balance: 0.00,
  contact_number: '',
  bank_address: '',
})

const loadingForm = ref(true)
const loadingSubmit = ref(false)
const formRef = ref()
const chartAccounts = ref<any[]>([])

const rules = {
  required: (value: any) => (value !== null && value !== undefined && value !== '') || 'Required.',
  numeric: (value: any) => !value || /^-?\d+(\.\d{1,2})?$/.test(String(value)) || 'Must be a valid amount.',
}

const statusOptions = ['Active', 'Inactive']

const fetchAccountData = async () => {
  try {
    loadingForm.value = true

    const accountId = route.params.id

    const [accountRes, coaRes]: any = await Promise.all([
      $api(`/bank-accounts/${route.params.id}`),
      $api('/chart-of-accounts', { params: { per_page: -1 } }),
    ])

    const data = accountRes.data || accountRes

    form.value = {
      bank_name: data.bank_name || '',
      holder_name: data.holder_name || '',
      account_number: data.account_number || '',
      chart_account_id: data.chart_account_id || null,
      opening_balance: data.opening_balance || 0,
      contact_number: data.contact_number || '',
      bank_address: data.bank_address || '',
    }

    const coaData = coaRes.data || coaRes

    chartAccounts.value = coaData.map((a: any) => ({
      title: a.code ? `${a.code} - ${a.name}` : a.name,
      value: a.id,
    }))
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
      await $api(`/bank-accounts/${route.params.id}`, {
        method: 'PUT',
        body: {
          bank_name: form.value.bank_name,
          holder_name: form.value.holder_name,
          account_number: form.value.account_number,
          chart_account_id: form.value.chart_account_id,
          opening_balance: form.value.opening_balance,
          contact_number: form.value.contact_number,
          bank_address: form.value.bank_address,
        },
      })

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

                <VCol cols="12">
                  <VSelect
                    v-model="form.chart_account_id"
                    :items="chartAccounts"
                    label="Linked Chart of Account"
                    :rules="[rules.required]"
                    placeholder="Select linked ledger account"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  sm="6"
                >
                  <VTextField
                    v-model.number="form.opening_balance"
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
