<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'

const route = useRoute()
const router = useRouter()

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Customer',
  },
})

const form = ref({
  name: '',
  email: '',
  contact: '',
  tax_number: '',
  website: '',
  currency: 'PHP',
  status: 'active',
  billing_name: '',
  billing_phone: '',
  billing_zip: '',
  billing_address: '',
  billing_country: '',
  billing_state: '',
  billing_city: '',
  shipping_name: '',
  shipping_phone: '',
  shipping_zip: '',
  shipping_address: '',
  shipping_country: '',
  shipping_state: '',
  shipping_city: '',
  notes: '',
})

const loading = ref(true)
const saving = ref(false)
const formRef = ref()
const serverErrors = ref<Record<string, string>>({})

// Snackbar
const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref('success')

const rules = {
  required: (value: any) => !!value || 'Required.',
  email: (value: string) => {
    if (!value)
      return true
    const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[ ^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\])|(([a-z\-0-9]+\.)+[a-z]{2,}))$/i

    return pattern.test(value) || 'Invalid e-mail.'
  },
}

const fetchCustomer = async (id: string) => {
  loading.value = true
  try {
    const response = await $api<any>(`/customers/${id}`)
    const data = response.data ?? response
    const billing = data.billing ?? {}
    const shipping = data.shipping ?? {}

    form.value = {
      name: data.name ?? '',
      email: data.email ?? '',
      contact: data.contact ?? '',
      tax_number: data.tax_number ?? '',
      website: data.website ?? '',
      currency: data.currency ?? 'PHP',
      status: data.is_active ? 'active' : 'inactive',
      billing_name: billing.name ?? '',
      billing_phone: billing.phone ?? '',
      billing_zip: billing.zip ?? '',
      billing_address: billing.address ?? '',
      billing_country: billing.country ?? '',
      billing_state: billing.state ?? '',
      billing_city: billing.city ?? '',
      shipping_name: shipping.name ?? '',
      shipping_phone: shipping.phone ?? '',
      shipping_zip: shipping.zip ?? '',
      shipping_address: shipping.address ?? '',
      shipping_country: shipping.country ?? '',
      shipping_state: shipping.state ?? '',
      shipping_city: shipping.city ?? '',
      notes: data.notes ?? '',
    }
  }
  catch (error) {
    console.error('Error fetching customer:', error)
    snackbarText.value = 'Failed to load customer data.'
    snackbarColor.value = 'error'
    snackbar.value = true
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  if (route.params.id)
    fetchCustomer(route.params.id as string)
})

const submitForm = async () => {
  const { valid } = await formRef.value.validate()
  if (!valid)
    return

  saving.value = true
  serverErrors.value = {}
  try {
    await $api(`/customers/${route.params.id}`, {
      method: 'PUT',
      body: {
        name: form.value.name,
        email: form.value.email,
        contact: form.value.contact,
        tax_number: form.value.tax_number,
        is_active: form.value.status === 'active' ? 1 : 0,
        billing_name: form.value.billing_name,
        billing_phone: form.value.billing_phone,
        billing_zip: form.value.billing_zip,
        billing_address: form.value.billing_address,
        billing_country: form.value.billing_country,
        billing_state: form.value.billing_state,
        billing_city: form.value.billing_city,
        shipping_name: form.value.shipping_name,
        shipping_phone: form.value.shipping_phone,
        shipping_zip: form.value.shipping_zip,
        shipping_address: form.value.shipping_address,
        shipping_country: form.value.shipping_country,
        shipping_state: form.value.shipping_state,
        shipping_city: form.value.shipping_city,
      },
    })
    snackbarText.value = 'Customer updated successfully!'
    snackbarColor.value = 'success'
    snackbar.value = true
    setTimeout(() => router.push(`/customers/${route.params.id}`), 1000)
  }
  catch (error: any) {
    if (error?.data?.errors) {
      serverErrors.value = Object.fromEntries(
        Object.entries(error.data.errors).map(([k, v]) => [k, (v as string[])[0]]),
      )
      snackbarText.value = 'Please fix the errors and try again.'
    }
    else {
      snackbarText.value = 'Failed to update customer. Please try again.'
    }
    snackbarColor.value = 'error'
    snackbar.value = true
  }
  finally {
    saving.value = false
  }
}

// Function to copy billing address to shipping address
const copyBillingToShipping = () => {
  form.value.shipping_name = form.value.billing_name
  form.value.shipping_phone = form.value.billing_phone
  form.value.shipping_zip = form.value.billing_zip
  form.value.shipping_address = form.value.billing_address
  form.value.shipping_country = form.value.billing_country
  form.value.shipping_state = form.value.billing_state
  form.value.shipping_city = form.value.billing_city
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Edit Customer
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Update existing customer profile
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/customers"
      >
        Back to Customers
      </VBtn>
    </div>

    <!-- Loading State -->
    <VCard
      v-if="loading"
      class="pa-6 text-center"
    >
      <VProgressCircular
        indeterminate
        color="primary"
      />
    </VCard>

    <!-- Form -->
    <VForm
      v-else
      ref="formRef"
      @submit.prevent="submitForm"
    >
      <VRow>
        <!-- Basic Info -->
        <VCol cols="12">
          <VCard title="Basic Information">
            <VCardText>
              <VRow>
                <VCol
                  cols="12"
                  md="4"
                >
                  <VTextField
                    v-model="form.name"
                    label="Company / Name"
                    :rules="[rules.required]"
                    :error-messages="serverErrors.name"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="4"
                >
                  <VTextField
                    v-model="form.contact"
                    label="Contact Number"
                    :rules="[rules.required]"
                    :error-messages="serverErrors.contact"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="4"
                >
                  <VTextField
                    v-model="form.email"
                    label="Email"
                    type="email"
                    :rules="[rules.email]"
                    :error-messages="serverErrors.email"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="4"
                >
                  <VTextField
                    v-model="form.tax_number"
                    label="Tax Number"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="4"
                >
                  <VTextField
                    v-model="form.website"
                    label="Website"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="4"
                >
                  <VSelect
                    v-model="form.currency"
                    :items="['PHP', 'USD', 'EUR', 'GBP']"
                    label="Default Currency"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="4"
                >
                  <VSelect
                    v-model="form.status"
                    :items="['active', 'inactive']"
                    label="Status"
                  />
                </VCol>
                <VCol cols="12">
                  <VTextarea
                    v-model="form.notes"
                    label="Private Notes"
                    rows="2"
                  />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Billing & Shipping Details -->
        <VCol
          cols="12"
          md="6"
        >
          <VCard title="Billing Address">
            <VCardText>
              <VRow>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.billing_name"
                    label="Name"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.billing_phone"
                    label="Phone"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
                <VCol cols="12">
                  <VTextarea
                    v-model="form.billing_address"
                    label="Address"
                    rows="3"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.billing_city"
                    label="City"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.billing_state"
                    label="State"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.billing_country"
                    label="Country"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.billing_zip"
                    label="Zip Code"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>
        </VCol>

        <VCol
          cols="12"
          md="6"
        >
          <VCard>
            <VCardItem class="d-flex justify-space-between align-center">
              <VCardTitle>Shipping Address</VCardTitle>
              <VBtn
                size="small"
                variant="tonal"
                prepend-icon="tabler-copy"
                @click="copyBillingToShipping"
              >
                Copy Billing
              </VBtn>
            </VCardItem>
            <VCardText>
              <VRow>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.shipping_name"
                    label="Name"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.shipping_phone"
                    label="Phone"
                  />
                </VCol>
                <VCol cols="12">
                  <VTextarea
                    v-model="form.shipping_address"
                    label="Address"
                    rows="3"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.shipping_city"
                    label="City"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.shipping_state"
                    label="State"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.shipping_country"
                    label="Country"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.shipping_zip"
                    label="Zip Code"
                  />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Submit Button -->
        <VCol
          cols="12"
          class="d-flex gap-4 mb-10"
        >
          <VBtn
            type="submit"
            color="primary"
            :loading="saving"
          >
            Update Customer
          </VBtn>
          <VBtn
            color="secondary"
            variant="tonal"
            :to="`/customers/${route.params.id}`"
          >
            Cancel
          </VBtn>
        </VCol>
      </VRow>
    </VForm>

    <!-- Snackbar -->
    <VSnackbar
      v-model="snackbar"
      :color="snackbarColor"
      :timeout="3000"
    >
      {{ snackbarText }}
    </VSnackbar>
  </div>
</template>

