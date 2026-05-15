<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { $api } from '@/utils/api'

const router = useRouter()

definePage({
  meta: {
    layout: 'default',
    title: 'Create Customer',
  },
})

const form = ref({
  name: '',
  email: '',
  password: '',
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

const loading = ref(false)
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
  minLength: (min: number) => (value: string) => (value && value.length >= min) || `Minimum ${min} characters.`,
}

const submitForm = async () => {
  const { valid } = await formRef.value.validate()
  if (!valid)
    return

  loading.value = true
  serverErrors.value = {}
  try {
    await $api('/customers', {
      method: 'POST',
      body: {
        name: form.value.name,
        email: form.value.email,
        password: form.value.password,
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
    snackbarText.value = 'Customer created successfully!'
    snackbarColor.value = 'success'
    snackbar.value = true
    setTimeout(() => router.push('/customers'), 1000)
  }
  catch (error: any) {
    if (error?.data?.errors) {
      serverErrors.value = Object.fromEntries(
        Object.entries(error.data.errors).map(([k, v]) => [k, (v as string[])[0]]),
      )
      snackbarText.value = 'Please fix the errors and try again.'
    }
    else {
      snackbarText.value = 'Failed to create customer. Please try again.'
    }
    snackbarColor.value = 'error'
    snackbar.value = true
  }
  finally {
    loading.value = false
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
          Create Customer
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Create a new customer profile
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

    <!-- Form -->
    <VForm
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
                    :rules="[rules.required, rules.email]"
                    :error-messages="serverErrors.email"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="4"
                >
                  <VTextField
                    v-model="form.password"
                    label="Password"
                    type="password"
                    :rules="[rules.required, rules.minLength(6)]"
                    :error-messages="serverErrors.password"
                    required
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
            <VCardHeader class="d-flex justify-space-between align-center">
              <VCardTitle>Shipping Address</VCardTitle>
              <VBtn
                size="small"
                variant="tonal"
                prepend-icon="tabler-copy"
                @click="copyBillingToShipping"
              >
                Copy Billing
              </VBtn>
            </VCardHeader>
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
          class="d-flex gap-4"
        >
          <VBtn
            type="submit"
            color="primary"
            :loading="loading"
          >
            Save Customer
          </VBtn>
          <VBtn
            color="secondary"
            variant="tonal"
            to="/customers"
          >
            Cancel
          </VBtn>
        </VCol>
      </VRow>
    </VForm>
  </div>
</template>
