<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Debit Note',
  },
})

const router = useRouter()
const route = useRoute()

const form = ref({
  vendor_id: null as number | null,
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

const vendors = ref<{ title: string; value: number }[]>([])
const statusOptions = ['Draft', 'Sent', 'Applied']

const fetchDebitNoteData = async () => {
  try {
    loadingForm.value = true
    const [vendorRes, noteRes] = await Promise.all([
      $api('/venders', { params: { per_page: 200 } }),
      $api(`/debit-notes/${route.params.id}`),
    ])
    vendors.value = (vendorRes.data || []).map((v: any) => ({ title: v.name, value: v.id }))
    const data = noteRes.data ?? noteRes
    form.value = {
      vendor_id: data.vendor,
      date: data.date,
      reference: data.reference,
      amount: data.amount,
      status: data.status ?? 'Applied',
      description: data.description ?? '',
    }
  }
  catch (error) {
    console.error('Error fetching debit note data:', error)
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
      await $api(`/debit-notes/${route.params.id}`, {
        method: 'PUT',
        body: {
          vendor: form.value.vendor_id,
          date: form.value.date,
          amount: form.value.amount,
          description: form.value.description,
        },
      })
      router.push(`/debit-notes/${route.params.id}`)
    }
    catch (error) {
      console.error('Error updating debit note:', error)
      alert('Failed to update debit note.')
    }
    finally {
      loadingSubmit.value = false
    }
  }
}

onMounted(() => {
  fetchDebitNoteData()
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Edit Debit Note
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Modify details of an issued vendor deduction
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/debit-notes"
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
              <VRow>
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
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.reference"
                    label="Debit Note Number"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-hash"
                    readonly
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="4"
                >
                  <VTextField
                    v-model="form.date"
                    label="Issue Date"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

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

                <VCol
                  cols="12"
                  md="4"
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
                    :to="`/debit-notes/${route.params.id}`"
                    min-width="120"
                  >
                    Cancel
                  </VBtn>
                  <VBtn
                    type="submit"
                    color="primary"
                    size="large"
                    :loading="loadingSubmit"
                    min-width="150"
                  >
                    Update Debit Note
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
