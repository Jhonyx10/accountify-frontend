<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { $api } from '@/utils/api'
import { useSnackbar } from '@/composables/useSnackbar'

const { showSnackbar } = useSnackbar()

definePage({
  meta: {
    layout: 'default',
    title: 'Issue Credit Note',
  },
})

const router = useRouter()

const form = ref({
  customer: null as number | null,
  invoice: null as number | null,
  date: new Date().toISOString().split('T')[0],
  reference: `CN-${Math.floor(1000 + Math.random() * 9000)}`,
  amount: null as number | null,
  status: 'Draft',
  description: '',
})

const invoicesData = ref<{ title: string; value: number }[]>([])
const loadingInvoices = ref(false)

const loading = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
  positiveNumber: (value: number) => value > 0 || 'Must be greater than zero.',
}

const customers = ref<{ title: string; value: number }[]>([])
const statusOptions = ['Draft', 'Sent', 'Applied']

const fetchData = async () => {
  try {
    const response = await $api('/customers')

    customers.value = (response.data || []).map((c: any) => ({
      title: c.name,
      value: c.id,
    }))
  }
  catch (error) {
    console.error('Error fetching customers:', error)
  }
}

const fetchInvoices = async (customerId: number) => {
  try {
    loadingInvoices.value = true

    const response = await $api('/invoices', {
      params: { customer_id: customerId },
    })

    invoicesData.value = (response.data || []).map((inv: any) => ({
      title: `Invoice #${inv.invoice_id} (${inv.issue_date})`,
      value: inv.id,
    }))
  }
  catch (error) {
    console.error('Error fetching invoices:', error)
    invoicesData.value = []
  }
  finally {
    loadingInvoices.value = false
  }
}

watch(() => form.value.customer, newVal => {
  if (newVal) {
    fetchInvoices(newVal)
    form.value.invoice = null
  }
  else {
    invoicesData.value = []
    form.value.invoice = null
  }
})

onMounted(() => {
  fetchData()
})

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    loading.value = true
    try {
      await $api('/credit-notes', {
        method: 'POST',
        body: form.value,
      })

      showSnackbar('Credit note created successfully!')
      router.push('/credit-notes')
    }
    catch (error) {
      console.error('Error creating credit note:', error)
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
          Issue Credit Note
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Provide financial credit against a customer's balance
        </p>
      </div>
      <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/credit-notes">
        Back to List
      </VBtn>
    </div>

    <!-- Form -->
    <VRow justify="center">
      <VCol cols="12" md="10" lg="8">
        <VCard>
          <VCardText class="pa-6">
            <VForm ref="formRef" @submit.prevent="submitForm">
              <VRow>
                <VCol cols="12" md="6">
                  <VSelect v-model="form.customer" :items="customers" label="Customer" :rules="[rules.required]"
                    required prepend-inner-icon="tabler-user" />
                </VCol>

                <VCol cols="12" md="6">
                  <VSelect v-model="form.invoice" :items="invoicesData" label="Apply to Invoice"
                    :rules="[rules.required]" :loading="loadingInvoices" :disabled="!form.customer" required
                    prepend-inner-icon="tabler-file-invoice" />
                </VCol>

                <VCol cols="12" md="6">
                  <VTextField v-model="form.reference" label="Credit Note Number" :rules="[rules.required]" required />
                </VCol>

                <VCol cols="12" md="4">
                  <VTextField v-model="form.date" label="Issue Date" :rules="[rules.required]" required />
                </VCol>

                <VCol cols="12" md="4">
                  <VTextField v-model.number="form.amount" label="Credit Amount" type="number" prefix="₱" step="0.01"
                    :rules="[rules.required, rules.positiveNumber]" required />
                </VCol>

                <VCol cols="12" md="4">
                  <VSelect v-model="form.status" :items="statusOptions" label="Status" :rules="[rules.required]"
                    required />
                </VCol>

                <VCol cols="12">
                  <VTextarea v-model="form.description" label="Reason / Description" rows="3"
                    placeholder="Provide details on why this credit is being issued..." :rules="[rules.required]"
                    required />
                </VCol>

                <VCol cols="12" class="mt-4 d-flex justify-end gap-4">
                  <VBtn color="secondary" variant="tonal" size="large" to="/credit-notes" min-width="120">
                    Cancel
                  </VBtn>
                  <VBtn type="submit" color="primary" size="large" :loading="loading" min-width="150">
                    Save Credit Note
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
