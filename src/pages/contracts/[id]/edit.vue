<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useApi } from '@/composables/useApi'

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Contract',
    navActiveLink: 'contracts',
  },
})

const router = useRouter()
const route = useRoute()
const contractId = route.params.id

const isSubmitting = ref(false)
const loading = ref(true)

const form = ref({
  customer: null as number | null,
  subject: '',
  value: '',
  type: null as number | null,
  start_date: '',
  end_date: '',
  edit_status: 'pending',
  description: '',
  notes: '',
})

const customers = ref<{ title: string; value: number }[]>([])
const contractTypes = ref<{ title: string; value: number }[]>([])

const statuses = [
  { title: 'Pending', value: 'pending' },
  { title: 'Accepted', value: 'accepted' },
  { title: 'Declined', value: 'declined' },
]

const rules = {
  required: (v: any) => !!v || 'Required',
}

const formRef = ref()

const fetchCustomers = async () => {
  const { data, error } = await useApi('/customers?per_page=100').get().json()
  if (!error.value && data.value) {
    customers.value = data.value.data.map((item: any) => ({
      title: item.name,
      value: item.id,
    }))
  }
}

const fetchContractTypes = async () => {
  const { data, error } = await useApi('/contract-types?per_page=100').get().json()
  if (!error.value && data.value) {
    contractTypes.value = data.value.data.map((item: any) => ({
      title: item.name,
      value: item.id,
    }))
  }
}

const fetchContract = async () => {
  try {
    const { data, error } = await useApi(`/contracts/${contractId}`).get().json()
    if (!error.value && data.value) {
      const item = data.value.data

      form.value = {
        customer: item.customer,
        subject: item.subject,
        value: item.value,
        type: item.type,
        start_date: item.start_date,
        end_date: item.end_date,
        edit_status: item.edit_status,
        description: item.description,
        notes: item.notes,
      }
    }
  }
  catch (e) {
    console.error('Error fetching contract:', e)
  }
}

onMounted(async () => {
  loading.value = true
  await Promise.all([
    fetchCustomers(),
    fetchContractTypes(),
    fetchContract(),
  ])
  loading.value = false
})

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    isSubmitting.value = true
    try {
      const { data, error } = await useApi(`/contracts/${contractId}`).put(form.value).json()

      if (!error.value && data.value)
        router.push(`/contracts/${contractId}`)
    }
    catch (error) {
      console.error('Submission error', error)
    }
    finally {
      isSubmitting.value = false
    }
  }
}
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Edit Contract
        </h2>
        <div class="d-flex align-center gap-2">
          <RouterLink
            to="/contracts"
            class="text-primary text-decoration-none font-weight-medium"
          >
            Contracts
          </RouterLink>
          <span class="text-medium-emphasis">/</span>
          <RouterLink
            :to="`/contracts/${contractId}`"
            class="text-primary text-decoration-none font-weight-medium"
          >
            {{ form.subject || 'Contract' }}
          </RouterLink>
          <span class="text-medium-emphasis">/</span>
          <span class="text-medium-emphasis">Edit</span>
        </div>
      </div>
      <div class="d-flex gap-3">
        <VBtn
          variant="tonal"
          color="secondary"
          :to="`/contracts/${contractId}`"
        >
          Cancel
        </VBtn>
        <VBtn
          color="primary"
          :loading="isSubmitting"
          :disabled="loading"
          @click="submitForm"
        >
          Update Contract
        </VBtn>
      </div>
    </div>

    <VRow
      v-if="loading"
      justify="center"
      class="mt-10"
    >
      <VProgressCircular
        indeterminate
        color="primary"
      />
    </VRow>

    <VRow v-else>
      <VCol
        cols="12"
        md="8"
      >
        <VCard class="mb-6">
          <VCardTitle class="pa-6 border-b">
            Contract Details
          </VCardTitle>
          <VCardText class="pa-6">
            <VForm
              ref="formRef"
              @submit.prevent="submitForm"
            >
              <VRow>
                <VCol cols="12">
                  <VTextField
                    v-model="form.subject"
                    label="Subject"
                    placeholder="e.g. Website Maintenance 2024"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.customer"
                    :items="customers"
                    label="Customer"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.type"
                    :items="contractTypes"
                    label="Contract Type"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.value"
                    label="Contract Value"
                    type="number"
                    prefix="₱"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.edit_status"
                    :items="statuses"
                    label="Status"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <AppDateTimePicker
                    v-model="form.start_date"
                    label="Start Date"
                    :config="{ enableTime: false, dateFormat: 'Y-m-d' }"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <AppDateTimePicker
                    v-model="form.end_date"
                    label="End Date"
                    :config="{ enableTime: false, dateFormat: 'Y-m-d' }"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol cols="12">
                  <VTextarea
                    v-model="form.description"
                    label="Description"
                    rows="4"
                    placeholder="Contract terms and description..."
                  />
                </VCol>
              </VRow>
            </VForm>
          </VCardText>
        </VCard>
      </VCol>

      <VCol
        cols="12"
        md="4"
      >
        <VCard class="mb-6">
          <VCardTitle class="pa-6 border-b">
            Additional Info
          </VCardTitle>
          <VCardText class="pa-6">
            <VRow>
              <VCol cols="12">
                <VTextarea
                  v-model="form.notes"
                  label="Private Notes"
                  rows="5"
                  placeholder="Internal notes not visible to customer..."
                />
              </VCol>
            </VRow>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>
  </div>
</template>
