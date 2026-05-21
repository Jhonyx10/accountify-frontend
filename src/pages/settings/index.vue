<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'
import { useModulePermission } from '@/plugins/casl/index'

definePage({
  meta: {
    title: 'Global System Settings',
  },
})

const { canManage } = useModulePermission()
const loading = ref(true)
const isSubmitting = ref(false)
const activeTab = ref('general')

const isMessageDialogVisible = ref(false)
const messageTitle = ref('')
const messageContent = ref('')
const messageColor = ref('primary')
const messageIcon = ref('tabler-info-circle')

const showMessage = (title: string, message: string, color = 'primary', icon = 'tabler-info-circle') => {
  messageTitle.value = title
  messageContent.value = message
  messageColor.value = color
  messageIcon.value = icon
  isMessageDialogVisible.value = true
}

const settings = ref({
  // General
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

  // Mail
  mail_driver: 'smtp',
  mail_host: '',
  mail_port: '587',
  mail_username: '',
  mail_password: '',
  mail_encryption: 'tls',
  mail_from_address: '',
  mail_from_name: '',

  // Payment - Stripe
  stripe_payment_is_on: 'off',
  stripe_key: '',
  stripe_secret: '',
  stripe_webhook_secret: '',

  // Payment - PayPal
  paypal_payment_is_on: 'off',
  paypal_client_id: '',
  paypal_secret: '',
  paypal_mode: 'sandbox',
})

const formRef = ref()

const fetchSettings = async () => {
  try {
    loading.value = true

    const response = await $api('/api/settings/all')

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
      const payload = Object.keys(settings.value).map(key => ({
        name: key,
        value: (settings.value as any)[key],
      }))

      await $api('/api/settings/bulk', {
        method: 'POST',
        body: { settings: payload },
      })

      showMessage('Success', 'Settings updated successfully!', 'success', 'tabler-check')
    }
    catch (error: any) {
      console.error('Submission error', error)
      showMessage('Error', error?.response?._data?.message || 'Failed to update settings', 'error', 'tabler-alert-circle')
    }
    finally {
      isSubmitting.value = false
    }
  }
}

const mailDrivers = [
  { title: 'SMTP', value: 'smtp' },
  { title: 'Mailgun', value: 'mailgun' },
  { title: 'Postmark', value: 'postmark' },
  { title: 'Sendmail', value: 'sendmail' },
]

const encryptionOptions = [
  { title: 'None', value: '' },
  { title: 'TLS', value: 'tls' },
  { title: 'SSL', value: 'ssl' },
]

const paypalModes = [
  { title: 'Sandbox', value: 'sandbox' },
  { title: 'Live', value: 'live' },
]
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
          Manage global platform configurations, mail servers, and payment gateways.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-device-floppy"
        :loading="isSubmitting"
        :disabled="!canManage('settings')"
        @click="submitForm"
      >
        Save Changes
      </VBtn>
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

    <div v-else>
      <VTabs
        v-model="activeTab"
        class="v-tabs-pill mb-6"
      >
        <VTab value="general">
          <VIcon
            start
            icon="tabler-settings"
          />
          General
        </VTab>
        <VTab value="email">
          <VIcon
            start
            icon="tabler-mail"
          />
          Email
        </VTab>
        <VTab value="payment">
          <VIcon
            start
            icon="tabler-credit-card"
          />
          Payment Gateways
        </VTab>
      </VTabs>

      <VForm
        ref="formRef"
        @submit.prevent="submitForm"
      >
        <VWindow
          v-model="activeTab"
          class="disable-tab-transition"
        >
          <!-- GENERAL TAB -->
          <VWindowItem value="general">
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
                          placeholder="Accountify"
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
                          placeholder="support@example.com"
                        />
                      </VCol>

                      <VCol
                        cols="12"
                        md="6"
                      >
                        <VTextField
                          v-model="settings.currency"
                          label="Default Currency Symbol"
                          placeholder="₱"
                        />
                      </VCol>
                      <VCol
                        cols="12"
                        md="6"
                      >
                        <VTextField
                          v-model="settings.timezone"
                          label="Default Timezone"
                          placeholder="Asia/Manila"
                        />
                      </VCol>

                      <VCol cols="12">
                        <VTextField
                          v-model="settings.footer_text"
                          label="Footer Text"
                          placeholder="© 2024 Accountify"
                        />
                      </VCol>
                    </VRow>
                  </VCardText>
                </VCard>

                <VCard title="Corporate Details">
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
                <VCard title="SaaS Preferences">
                  <VCardText class="d-flex flex-column gap-4">
                    <VCard
                      variant="outlined"
                      class="pa-4"
                    >
                      <div class="d-flex justify-space-between align-center">
                        <div>
                          <div class="font-weight-medium">
                            Public Registration
                          </div>
                          <div class="text-caption">
                            Allow new signups.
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
                            Free Trial
                          </div>
                          <div class="text-caption">
                            Offer default trial.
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
                          label="Trial Days"
                          type="number"
                          density="compact"
                        />
                      </div>
                    </VExpandTransition>
                  </VCardText>
                </VCard>
              </VCol>
            </VRow>
          </VWindowItem>

          <!-- EMAIL TAB -->
          <VWindowItem value="email">
            <VRow>
              <VCol
                cols="12"
                md="8"
              >
                <VCard title="Mail SMTP Settings">
                  <VCardText>
                    <VRow>
                      <VCol
                        cols="12"
                        md="6"
                      >
                        <VSelect
                          v-model="settings.mail_driver"
                          label="Mail Driver"
                          :items="mailDrivers"
                        />
                      </VCol>
                      <VCol
                        cols="12"
                        md="6"
                      >
                        <VTextField
                          v-model="settings.mail_host"
                          label="Mail Host"
                          placeholder="smtp.mailtrap.io"
                        />
                      </VCol>
                      <VCol
                        cols="12"
                        md="4"
                      >
                        <VTextField
                          v-model="settings.mail_port"
                          label="Mail Port"
                          placeholder="587"
                        />
                      </VCol>
                      <VCol
                        cols="12"
                        md="4"
                      >
                        <VTextField
                          v-model="settings.mail_username"
                          label="Mail Username"
                        />
                      </VCol>
                      <VCol
                        cols="12"
                        md="4"
                      >
                        <VTextField
                          v-model="settings.mail_password"
                          label="Mail Password"
                          type="password"
                        />
                      </VCol>
                      <VCol
                        cols="12"
                        md="6"
                      >
                        <VSelect
                          v-model="settings.mail_encryption"
                          label="Mail Encryption"
                          :items="encryptionOptions"
                        />
                      </VCol>
                    </VRow>
                  </VCardText>
                </VCard>

                <VCard
                  title="Sender Details"
                  class="mt-6"
                >
                  <VCardText>
                    <VRow>
                      <VCol
                        cols="12"
                        md="6"
                      >
                        <VTextField
                          v-model="settings.mail_from_address"
                          label="Mail From Address"
                          placeholder="hello@accountify.com"
                        />
                      </VCol>
                      <VCol
                        cols="12"
                        md="6"
                      >
                        <VTextField
                          v-model="settings.mail_from_name"
                          label="Mail From Name"
                          placeholder="Accountify Support"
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
                <VAlert
                  type="info"
                  variant="tonal"
                  title="Mail Tip"
                >
                  Configure your SMTP settings to allow the system to send verification emails, invoices, and
                  notifications to your users.
                </VAlert>
              </VCol>
            </VRow>
          </VWindowItem>

          <!-- PAYMENT TAB -->
          <VWindowItem value="payment">
            <VRow>
              <VCol
                cols="12"
                md="6"
              >
                <!-- Stripe Configuration -->
                <VCard class="mb-6">
                  <VCardItem>
                    <VCardTitle>Stripe Configuration</VCardTitle>
                    <template #append>
                      <VSwitch
                        v-model="settings.stripe_payment_is_on"
                        true-value="on"
                        false-value="off"
                        color="primary"
                        hide-details
                      />
                    </template>
                  </VCardItem>

                  <VCardText>
                    <VRow>
                      <VCol cols="12">
                        <VTextField
                          v-model="settings.stripe_key"
                          label="Stripe Publishable Key"
                          :disabled="settings.stripe_payment_is_on === 'off'"
                        />
                      </VCol>
                      <VCol cols="12">
                        <VTextField
                          v-model="settings.stripe_secret"
                          label="Stripe Secret Key"
                          type="password"
                          :disabled="settings.stripe_payment_is_on === 'off'"
                        />
                      </VCol>
                      <VCol cols="12">
                        <VTextField
                          v-model="settings.stripe_webhook_secret"
                          label="Stripe Webhook Secret"
                          type="password"
                          :disabled="settings.stripe_payment_is_on === 'off'"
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
                <!-- PayPal Configuration -->
                <VCard>
                  <VCardItem>
                    <VCardTitle>PayPal Configuration</VCardTitle>
                    <template #append>
                      <VSwitch
                        v-model="settings.paypal_payment_is_on"
                        true-value="on"
                        false-value="off"
                        color="info"
                        hide-details
                      />
                    </template>
                  </VCardItem>

                  <VCardText>
                    <VRow>
                      <VCol cols="12">
                        <VTextField
                          v-model="settings.paypal_client_id"
                          label="PayPal Client ID"
                          :disabled="settings.paypal_payment_is_on === 'off'"
                        />
                      </VCol>
                      <VCol cols="12">
                        <VTextField
                          v-model="settings.paypal_secret"
                          label="PayPal Secret Key"
                          type="password"
                          :disabled="settings.paypal_payment_is_on === 'off'"
                        />
                      </VCol>
                      <VCol cols="12">
                        <VSelect
                          v-model="settings.paypal_mode"
                          label="PayPal Mode"
                          :items="paypalModes"
                          :disabled="settings.paypal_payment_is_on === 'off'"
                        />
                      </VCol>
                    </VRow>
                  </VCardText>
                </VCard>
              </VCol>
            </VRow>
          </VWindowItem>
        </VWindow>
      </VForm>
    </div>

    <MessageDialog
      v-model:is-dialog-visible="isMessageDialogVisible"
      :title="messageTitle"
      :message="messageContent"
      :color="messageColor"
      :icon="messageIcon"
    />
  </div>
</template>

<style lang="scss">
.disable-tab-transition {
  .v-window__container {
    transition: none !important;
  }
}
</style>
