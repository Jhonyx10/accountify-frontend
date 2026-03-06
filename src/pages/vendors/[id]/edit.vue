<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Vendor',
  },
})

const router = useRouter()
const route = useRoute()

const form = ref({
  name: '',
  contact: '',
  email: '',
  tax_number: '',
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
})

const loadingForm = ref(true)
const loadingSubmit = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
  email: (value: string) => {
    if (!value)
      return true // optional if we strictly want it optional
    const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\])|(([a-z\-0-9]+\.)+[a-z]{2,}))$/i

    return pattern.test(value) || 'Invalid e-mail.'
  },
}

const fetchVendorData = async () => {
  try {
    loadingForm.value = true

    const vendorId = route.params.id

    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 500))

    // Mock data population
    form.value = {
      name: 'ABC Supplies',
      contact: '+1 555-0100',
      email: 'contact@abcsupplies.com',
      tax_number: 'TAX-00123',
      billing_name: 'ABC Supplies HQ',
      billing_phone: '+1 555-0100',
      billing_zip: '10001',
      billing_address: '100 Warehouse Way',
      billing_country: 'USA',
      billing_state: 'NY',
      billing_city: 'New York',
      shipping_name: 'ABC Supplies Depot',
      shipping_phone: '+1 555-0100',
      shipping_zip: '07101',
      shipping_address: '200 Supply Chain Rd',
      shipping_country: 'USA',
      shipping_state: 'NJ',
      shipping_city: 'Newark',
    }
  }
  catch (error) {
    console.error('Error fetching vendor data for editing:', error)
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
      // TODO: Replace with actual API call
      console.log('Submitting updated vendor:', form.value, 'Vendor ID:', route.params.id)

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))

      // Navigate back to vendor details or list
      router.push(`/vendors/${route.params.id}`)
    }
    catch (error) {
      console.error('Error updating vendor:', error)
    }
    finally {
      loadingSubmit.value = false
    }
  }
}

const copyBillingToShipping = () => {
  form.value.shipping_name = form.value.billing_name
  form.value.shipping_phone = form.value.billing_phone
  form.value.shipping_zip = form.value.billing_zip
  form.value.shipping_address = form.value.billing_address
  form.value.shipping_country = form.value.billing_country
  form.value.shipping_state = form.value.billing_state
  form.value.shipping_city = form.value.billing_city
}

onMounted(() => {
  fetchVendorData()
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Edit Vendor
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Update the profile and addresses for this supplier
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/vendors"
      >
        Back to Vendors
      </VBtn>
    </div>

    <!-- Loading Skeleton -->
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
                  md="6"
                >
                  <VTextField
                    v-model="form.name"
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
                    v-model="form.contact"
                    label="Contact Number"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.email"
                    label="Email"
                    type="email"
                    :rules="[rules.required, rules.email]"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.tax_number"
                    label="Tax Number"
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
            :loading="loadingSubmit"
          >
            Update Vendor
          </VBtn>
          <VBtn
            color="secondary"
            variant="tonal"
            :to="`/vendors/${route.params.id}`"
          >
            Cancel
          </VBtn>
        </VCol>
      </VRow>
    </VForm>
  </div>
</template>
