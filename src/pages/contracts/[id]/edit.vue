<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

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

// Mock Data
const customers = [
  { title: 'Acme Corp', value: 1 },
  { title: 'TechNova', value: 2 },
  { title: 'Global Industries', value: 3 },
]

const contractTypes = ref<any[]>([])

const statuses = [
  { title: 'Pending', value: 'pending' },
  { title: 'Accepted', value: 'accepted' },
  { title: 'Declined', value: 'declined' },
]

const rules = {
  required: (v: any) => !!v || 'Required',
}

const formRef = ref()

onMounted(async () => {
  loading.value = true
  try {
    // Fetch Contract Types from API
    try {
      const typesRes = await $api('/contract-types')
      contractTypes.value = (typesRes.data || typesRes).map((c: any) => ({
        title: c.name,
        value: c.id
      }))
    } catch (err) {
      console.error('Failed to fetch contract types', err)
    }

    // Simulate API for fetching contract details
    await new Promise(resolve => setTimeout(resolve, 800))

    form.value = {
      customer: 1,
      subject: 'Annual Maintenance Contract 2024',
      value: '12000',
      type: 1,
      start_date: '2024-01-01',
      end_date: '2024-12-31',
      edit_status: 'accepted',
      description: 'This contract covers all routine maintenance for server infrastructure.',
      notes: 'Client requested quarterly check-in meetings.',
    }
  }
  catch (e) {
    console.error(e)
  }
  finally {
    loading.value = false
  }
})

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    isSubmitting.value = true
    try {
      console.log('Update Contract:', form.value)

      // Simulate API
      await new Promise(resolve => setTimeout(resolve, 800))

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
