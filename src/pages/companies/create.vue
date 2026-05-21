<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { $api } from '@/utils/api'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    layout: 'default',
    title: 'Add Company',
  },
})

const router = useRouter()

const form = ref({
  name: '',
  email: '',
  contact: '',
  tax_number: '',
  website: '',
  address: '',
  city: '',
  state: '',
  country: '',
  zip: '',
  status: 'Active',
  password: '',
  password_confirmation: '',
})

const loading = ref(false)
const formRef = ref()

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showMessage = (message: string) => {
  messageContent.value = message
  isMessageDialogVisible.value = true
}

const rules = {
  required: (value: any) => !!value || 'Required.',
  email: (value: string) => {
    if (!value)
      return true // optional if we strictly want it optional, else required
    const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\])|(([a-z\-0-9]+\.)+[a-z]{2,}))$/i

    return pattern.test(value) || 'Invalid e-mail.'
  },
}

const statusOptions = ['Active', 'Inactive', 'Suspended']

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    if (form.value.password !== form.value.password_confirmation) {
      showMessage('Passwords do not match')

      return
    }

    loading.value = true
    try {
      const payload = {
        name: form.value.name,
        email: form.value.email,
        password: form.value.password,
        password_confirmation: form.value.password_confirmation,
        contact: form.value.contact,
        website: form.value.website,
        address: form.value.address,
        city: form.value.city,
        state: form.value.state,
        country: form.value.country,
        zip: form.value.zip,
        tax_number: form.value.tax_number,
        is_active: form.value.status === 'Active' ? 1 : 0,
        is_enable_login: form.value.status !== 'Suspended' ? 1 : 0,
      }

      await $api('/companies', {
        method: 'POST',
        body: payload,
      })

      // Navigate back
      router.push('/companies')
    }
    catch (error: any) {
      console.error('Error creating company:', error)
      showMessage(error?.response?._data?.message || 'Failed to create company')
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
          Add Company
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Register a new corporate tenant or profile
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/companies"
      >
        Back to List
      </VBtn>
    </div>

    <!-- Form -->
    <VForm
      ref="formRef"
      @submit.prevent="submitForm"
    >
      <VRow>
        <VCol
          cols="12"
          md="8"
        >
          <VCard
            title="Profile & Contact"
            class="mb-6"
          >
            <VCardText>
              <VRow>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.name"
                    label="Company Name"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.tax_number"
                    label="Tax ID / Registration Number"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="4"
                >
                  <VTextField
                    v-model="form.email"
                    label="Corporate Email"
                    type="email"
                    :rules="[rules.required, rules.email]"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="4"
                >
                  <VTextField
                    v-model="form.contact"
                    label="Phone Number"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="4"
                >
                  <VTextField
                    v-model="form.website"
                    label="Website URL"
                    placeholder="https://"
                  />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>

          <VCard
            title="Security Credentials"
            class="mb-6"
          >
            <VCardText>
              <VRow>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.password"
                    label="Password"
                    type="password"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.password_confirmation"
                    label="Confirm Password"
                    type="password"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>

          <VCard title="Headquarters / Billing Address">
            <VCardText>
              <VRow>
                <VCol cols="12">
                  <VTextarea
                    v-model="form.address"
                    label="Street Address"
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
                    v-model="form.city"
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
                    v-model="form.state"
                    label="State/Province"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="form.country"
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
                    v-model="form.zip"
                    label="Zip/Postal Code"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Sidebar / Meta -->
        <VCol
          cols="12"
          md="4"
        >
          <VCard
            title="Account Settings"
            class="h-100"
          >
            <VCardText>
              <VSelect
                v-model="form.status"
                :items="statusOptions"
                label="System Status"
                :rules="[rules.required]"
                required
                hint="Suspended accounts cannot log in."
                persistent-hint
              />

              <div class="mt-8">
                <VBtn
                  type="submit"
                  color="primary"
                  block
                  size="large"
                  :loading="loading"
                >
                  Create Company
                </VBtn>
                <VBtn
                  color="secondary"
                  variant="tonal"
                  block
                  size="large"
                  class="mt-4"
                  to="/companies"
                >
                  Cancel
                </VBtn>
              </div>
            </VCardText>
          </VCard>
        </VCol>
      </VRow>
    </VForm>

    <MessageDialog
      v-model:is-dialog-visible="isMessageDialogVisible"
      :message="messageContent"
      color="error"
      icon="tabler-alert-circle"
    />
  </div>
</template>
