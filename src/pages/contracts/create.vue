<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useApi } from '@/composables/useApi'

definePage({
  meta: {
    layout: 'default',
    title: 'Create Contract',
    navActiveLink: 'contracts',
  },
})

const router = useRouter()
const isSubmitting = ref(false)

const form = ref({
  customer: null,
  subject: '',
  value: '',
  type: null,
  start_date: '',
  end_date: '',
  edit_status: 'pending',
  description: '',
  notes: '',
})

interface Customer {
  value: number
  title: string
}

interface ContractType {
  value: number
  title: string
}

const customers = ref<Customer[]>([])
const contractTypes = ref<ContractType[]>([])

const customerSearch = ref('')

const filteredCustomers = computed(() => {
  if (!customerSearch.value)
    return customers.value

  return customers.value.filter(customer =>
    customer.title.toLowerCase().includes(customerSearch.value.toLowerCase()),
  )
})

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

const statuses = [
  { title: 'Pending', value: 'pending' },
  { title: 'Accepted', value: 'accepted' },
  { title: 'Declined', value: 'declined' },
]

onMounted(() => {
  fetchCustomers()
  fetchContractTypes()
})

const rules = {
  required: (v: any) => !!v || 'Required',
}

const formRef = ref()

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    isSubmitting.value = true
    try {
      const { data, error } = await useApi('/contracts').post(form.value).json()

      if (!error.value && data.value)
        router.push('/contracts')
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
          Create Contract
        </h2>
        <div class="d-flex align-center gap-2">
          <RouterLink
            to="/contracts"
            class="text-primary text-decoration-none font-weight-medium"
          >
            Contracts
          </RouterLink>
          <span class="text-medium-emphasis">/</span>
          <span class="text-medium-emphasis">New</span>
        </div>
      </div>
      <div class="d-flex gap-3">
        <VBtn
          variant="tonal"
          color="secondary"
          to="/contracts"
        >
          Cancel
        </VBtn>
        <VBtn
          color="primary"
          :loading="isSubmitting"
          @click="submitForm"
        >
          Save Contract
        </VBtn>
      </div>
    </div>

    <VRow>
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
                    :items="filteredCustomers"
                    label="Customer"
                    :rules="[rules.required]"
                    required
                    :menu-props="{ closeOnContentClick: false }"
                  >
                    <template #prepend-item>
                      <div class="pa-2">
                        <VTextField
                          v-model="customerSearch"
                          placeholder="Search customer..."
                          prepend-inner-icon="tabler-search"
                          clearable
                          density="compact"
                          hide-details
                          @click.stop
                          @keydown.stop
                          @mousedown.stop
                        />
                      </div>
                      <VDivider class="mt-2" />
                    </template>
                  </VSelect>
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
