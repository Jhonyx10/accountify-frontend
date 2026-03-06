<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'

definePage({
  meta: {
    title: 'Global System Settings',
  },
})

const loading = ref(true)
const isSubmitting = ref(false)

const settings = ref({
  app_name: 'Accountify',
  support_email: 'support@example.com',
  company_name: 'Acme Corp',
  company_address: '',
  company_contact: '',
  currency: 'PHP',
  timezone: 'Asia/Manila',
  enable_registration: 'on',
  enable_trial: 'on',
  trial_days: 14,
  footer_text: '© 2024 Accountify. All rights reserved.',
})

const formRef = ref()

const fetchSettings = async () => {
  try {
    loading.value = true

    const response = await $api('/settings/all')

    // The endpoint returns { success: true, data: { key: value, ... } }
    const data = response.data ?? response
    if (typeof data === 'object' && data !== null) {
      Object.keys(data).forEach(key => {
        if (key in settings.value)
          (settings.value as any)[key] = data[key]
      })
    }
  }
  catch (error) {
    console.error('Error fetching system settings:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchSettings()
})

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    isSubmitting.value = true
    try {
      // Reformat as array of {name, value} or object depending on backend expectation.
      // Usually bulk updates accept { settings: { key: value } } or array
      const payload = Object.keys(settings.value).map(key => ({
        name: key,
        value: (settings.value as any)[key],
      }))

      await $api('/settings/bulk', {
        method: 'POST',
        body: { settings: payload }, // Wrap in settings just in case, or adapt as needed
      })

      alert('Settings updated successfully!')
    }
    catch (error: any) {
      console.error('Submission error', error)
      alert(error?.response?._data?.message || 'Failed to update settings')
    }
    finally {
      isSubmitting.value = false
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
          System Settings
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage global platform configurations and SaaS preferences.
        </p>
      </div>
    </div>

    <VRow v-if="loading">
      <VCol
        cols="12"
        class="text-center mt-10"
      >
        <VProgressCircular
          indeterminate
          color="primary"
        />
      </VCol>
    </VRow>

    <VForm
      v-else
      ref="formRef"
      @submit.prevent="submitForm"
    >
      <VRow>
        <VCol
          cols="12"
          md="8"
        >
          <VCard
            title="General Configurations"
            class="mb-6"
          >
            <VCardText>
              <VRow>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="settings.app_name"
                    label="Application Name"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="settings.support_email"
                    label="Support Email"
                    type="email"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="settings.currency"
                    label="Default Currency"
                    hint="E.g., USD, PHP"
                    persistent-hint
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="settings.timezone"
                    label="Default Timezone"
                    hint="E.g., Asia/Manila"
                    persistent-hint
                    required
                  />
                </VCol>

                <VCol cols="12">
                  <VTextField
                    v-model="settings.footer_text"
                    label="Footer Text"
                    required
                  />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>

          <VCard
            title="Corporate Details"
            class="mb-6"
          >
            <VCardText>
              <VRow>
                <VCol cols="12">
                  <VTextField
                    v-model="settings.company_name"
                    label="Company Name"
                  />
                </VCol>
                <VCol cols="12">
                  <VTextField
                    v-model="settings.company_address"
                    label="Company Address"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model="settings.company_contact"
                    label="Contact Number"
                  />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>
        </VCol>

        <VCol
          cols="12"
          md="4"
        >
          <VCard
            title="SaaS Preferences"
            class="h-100"
          >
            <VCardText class="d-flex flex-column gap-4">
              <VCard
                variant="outlined"
                class="pa-4"
              >
                <div class="d-flex justify-space-between align-center">
                  <div>
                    <div class="font-weight-medium">
                      Enable Registration
                    </div>
                    <div class="text-caption text-medium-emphasis">
                      Allow new public signups.
                    </div>
                  </div>
                  <VSwitch
                    v-model="settings.enable_registration"
                    true-value="on"
                    false-value="off"
                    color="primary"
                    hide-details
                  />
                </div>
              </VCard>

              <VCard
                variant="outlined"
                class="pa-4"
              >
                <div class="d-flex justify-space-between align-center">
                  <div>
                    <div class="font-weight-medium">
                      Enable Free Trial
                    </div>
                    <div class="text-caption text-medium-emphasis">
                      Offer a default free trial for
                      new tenants.
                    </div>
                  </div>
                  <VSwitch
                    v-model="settings.enable_trial"
                    true-value="on"
                    false-value="off"
                    color="success"
                    hide-details
                  />
                </div>
              </VCard>

              <VExpandTransition>
                <div v-show="settings.enable_trial === 'on'">
                  <VTextField
                    v-model.number="settings.trial_days"
                    label="Default Trial Days"
                    type="number"
                    append-inner-icon="tabler-calendar"
                  />
                </div>
              </VExpandTransition>

              <div class="mt-auto pt-6">
                <VBtn
                  type="submit"
                  block
                  color="primary"
                  size="large"
                  prepend-icon="tabler-device-floppy"
                  :loading="isSubmitting"
                >
                  Save Configurations
                </VBtn>
              </div>
            </VCardText>
          </VCard>
        </VCol>
      </VRow>
    </VForm>
  </div>
</template>
