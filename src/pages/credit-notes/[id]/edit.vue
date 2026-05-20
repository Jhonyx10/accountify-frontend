<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'
import { useSnackbar } from '@/composables/useSnackbar'

const { showSnackbar } = useSnackbar()

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Credit Note',
  },
})

const router = useRouter()
const route = useRoute()

const form = ref({
  customer: null as number | null,
  invoice: null as number | null,
  date: '',
  reference: '',
  amount: null as number | null,
  status: 'Draft',
  description: '',
})

const loadingForm = ref(true)
const loadingSubmit = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
  positiveNumber: (value: number) => value > 0 || 'Must be greater than zero.',
}

const customers = ref<{ title: string; value: number }[]>([])
const invoicesData = ref<{ title: string; value: number }[]>([])
const loadingInvoices = ref(false)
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

const fetchCreditNoteData = async () => {
  try {
    loadingForm.value = true

    const creditNoteId = route.params.id
    const response = await $api(`/credit-notes/${creditNoteId}`)
    const data = response.data

    form.value = {
      customer: data.customer,
      invoice: data.invoice,
      date: data.date,
      reference: data.reference || '',
      amount: parseFloat(data.amount),
      status: data.status,
      description: data.description || '',
    }

    if (data.customer) {
      await fetchInvoices(data.customer)
      // Ensure the invoice ID is set correctly after fetching the list
      form.value.invoice = data.invoice
    }
  }
  catch (error) {
    console.error('Error fetching credit note data:', error)
  }
  finally {
    loadingForm.value = false
  }
}

watch(() => form.value.customer, async (newVal, oldVal) => {
  if (oldVal !== undefined && newVal && newVal !== oldVal) {
    await fetchInvoices(newVal)
    form.value.invoice = null
  }
})

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    loadingSubmit.value = true
    try {
      await $api(`/credit-notes/${route.params.id}`, {
        method: 'PUT',
        body: form.value,
      })

      showSnackbar('Credit note updated successfully!')
      router.push('/credit-notes')
    }
    catch (error) {
      console.error('Error updating credit note:', error)
    }
    finally {
      loadingSubmit.value = false
    }
  }
}

onMounted(async () => {
  await fetchData()
  await fetchCreditNoteData()
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Edit Credit Note
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Modify details of an issued customer credit
        </p>
      </div>
      <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/credit-notes">
        Back
      </VBtn>
    </div>

    <!-- Skeleton -->
    <VRow v-if="loadingForm">
      <VCol cols="12" class="text-center">
        <VProgressCircular indeterminate color="primary" />
      </VCol>
    </VRow>

    <!-- Form -->
    <VRow v-else justify="center">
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
                  <AppDateTimePicker v-model="form.date" label="Issue Date" :rules="[rules.required]" required />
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
                  <VBtn color="secondary" variant="tonal" size="large" :to="`/credit-notes/${route.params.id}`"
                    min-width="120">
                    Cancel
                  </VBtn>
                  <VBtn type="submit" color="primary" size="large" :loading="loadingSubmit" min-width="150">
                    Update Credit Note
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
