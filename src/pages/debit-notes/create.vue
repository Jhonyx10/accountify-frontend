<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { $api } from '@/utils/api'

definePage({
  meta: {
    layout: 'default',
    title: 'Issue Debit Note',
  },
})

const router = useRouter()

const form = ref({
  vendor_id: null as number | null,
  bill_id: null as number | null,
  date: new Date().toISOString().split('T')[0],
  amount: null as number | null,
  description: '',
})

const loading = ref(false)
const loadingBills = ref(false)
const formRef = ref()

const vendors = ref<{ title: string; value: number }[]>([])
const bills = ref<{ title: string; value: number }[]>([])

const rules = {
  required: (value: any) => !!value || 'Required.',
  positiveNumber: (value: number) => value > 0 || 'Must be greater than zero.',
}

// On mount: load vendors
onMounted(async () => {
  try {
    const res = await $api('/venders', { params: { per_page: 200 } })
    vendors.value = (res.data || []).map((v: any) => ({ title: v.name, value: v.id }))
  }
  catch (e) {
    console.error('Failed to load vendors:', e)
  }
})

// When vendor changes: load their bills
const handleVendorChange = async () => {
  form.value.bill_id = null
  bills.value = []
  if (!form.value.vendor_id)
    return
  try {
    loadingBills.value = true
    const res = await $api('/bills', { params: { vender_id: form.value.vendor_id, per_page: 200 } })
    bills.value = (res.data || []).map((b: any) => ({
      title: `Bill #${b.bill_id ?? b.id} — ₱${Number(b.total_amount || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`,
      value: b.id,
    }))
  }
  catch (e) {
    console.error('Failed to load bills:', e)
  }
  finally {
    loadingBills.value = false
  }
}

const submitForm = async () => {
  const { valid } = await formRef.value.validate()
  if (!valid)
    return

  loading.value = true
  try {
    await $api('/debit-notes', {
      method: 'POST',
      body: {
        vendor: form.value.vendor_id,
        bill: form.value.bill_id ?? 0,
        date: form.value.date,
        amount: form.value.amount,
        description: form.value.description,
      },
    })
    router.push('/debit-notes')
  }
  catch (error) {
    console.error('Error creating debit note:', error)
    alert('Failed to save debit note. Please check all fields and try again.')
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
          Issue Debit Note
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Signal a vendor that you've deducted an amount from their payable balance
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/debit-notes"
      >
        Back to List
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
              <VRow>
                <!-- Vendor -->
                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.vendor_id"
                    :items="vendors"
                    label="Vendor"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-building-store"
                    @update:model-value="handleVendorChange"
                  />
                </VCol>

                <!-- Bill Reference (optional) -->
                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.bill_id"
                    :items="bills"
                    :loading="loadingBills"
                    label="Link to Bill (optional)"
                    placeholder="Select a bill..."
                    clearable
                    prepend-inner-icon="tabler-file-invoice"
                    :disabled="!form.vendor_id"
                  />
                </VCol>

                <!-- Date -->
                <VCol
                  cols="12"
                  md="4"
                >
                  <AppDateTimePicker
                    v-model="form.date"
                    label="Issue Date"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-calendar"
                  />
                </VCol>

                <!-- Amount -->
                <VCol
                  cols="12"
                  md="4"
                >
                  <VTextField
                    v-model.number="form.amount"
                    label="Debit Amount"
                    type="number"
                    prefix="₱"
                    step="0.01"
                    :rules="[rules.required, rules.positiveNumber]"
                    required
                  />
                </VCol>

                <!-- Description -->
                <VCol cols="12">
                  <VTextarea
                    v-model="form.description"
                    label="Reason / Description"
                    rows="3"
                    placeholder="Provide details on why this debit is being applied to the vendor..."
                    :rules="[rules.required]"
                    required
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
                    to="/debit-notes"
                    min-width="120"
                  >
                    Cancel
                  </VBtn>
                  <VBtn
                    type="submit"
                    color="primary"
                    size="large"
                    :loading="loading"
                    min-width="150"
                  >
                    Save Debit Note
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
