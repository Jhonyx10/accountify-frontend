<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { $api } from '@/utils/api'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    title: 'Referral Program Tracker',
  },
})

const userData = useCookie('userData')
const isCustomer = computed(() => userData.value?.type === 'customer')

const loading = ref(false)
const search = ref('')

const isMessageDialogVisible = ref(false)
const messageContent = ref('')
const messageTitle = ref('')
const messageColor = ref('success')
const messageIcon = ref('tabler-check')

const showMessage = (title: string, message: string, color = 'success', icon = 'tabler-check') => {
  messageTitle.value = title
  messageContent.value = message
  messageColor.value = color
  messageIcon.value = icon
  isMessageDialogVisible.value = true
}

const referralData = ref<any[]>([])

const fetchReferrals = async () => {
  loading.value = true
  try {
    const response = await $api('/referrals')
    if (response.success && response.data) {
      referralData.value = response.data.transactions || []
      globalRewardAmount.value = response.data.saveRewardAmount
    }
  }
  catch (error) {
    console.error('Failed to fetch referrals:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchReferrals()
})

const headers = computed(() => {
  const baseHeaders: any[] = [
    { title: isCustomer.value ? 'Customer Name' : 'Referrer Name', key: 'referrerName', sortable: true },
    { title: 'Referral Code', key: 'referralCode', align: 'center' },
  ]

  if (!isCustomer.value)
    baseHeaders.push({ title: 'Signups', key: 'signedUpCount', align: 'end' })

  baseHeaders.push(
    { title: 'Commission Earned', key: 'commissionEarned', align: 'end' },
    { title: 'Status', key: 'status', align: 'center' },
    { title: 'Actions', key: 'actions', sortable: false, align: 'center' },
  )

  return baseHeaders
})

const totalSignups = computed(() => referralData.value.reduce((acc, row) => acc + row.signedUpCount, 0))
const totalCommission = computed(() => referralData.value.reduce((acc, row) => acc + row.commissionEarned, 0))

const resolveStatusColor = (status: string) => {
  switch (status) {
    case 'Active': return 'success'
    case 'Inactive': return 'secondary'
    case 'Suspended': return 'error'
    default: return 'primary'
  }
}

const copyCode = (code: string) => {
  navigator.clipboard.writeText(code)
  showMessage('Link Copied', `Copied ${code} to clipboard`, 'info', 'tabler-copy')
}

const formatCurrency = (value: number) => {
  if (value === 0)
    return '-'

  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value)
}

const viewDetails = (item: any) => {
  showMessage('Referrer Details', `Viewing details for: ${item.referrerName}`, 'info', 'tabler-eye')
}

const isSubmitting = ref(false)
const globalRewardAmount = ref<number | null>(null)

const saveSettings = async () => {
  isSubmitting.value = true
  try {
    const response = await $api('/referral-settings', {
      method: 'POST',
      body: {
        saveRewardAmount: globalRewardAmount.value,
        is_active: 1,
      },
    })

    if (response.success) {
      showMessage('Success', 'Global Reward Settings Saved.')
      fetchReferrals() // Refresh stats
    }
  }
  catch (error) {
    console.error('Failed to save tracking settings:', error)
  }
  finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Referral Program
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Drive growth by incentivizing user recommendations.
        </p>
      </div>
    </div>

    <!-- Analytics Cards -->
    <VRow class="mb-6">
      <VCol
        cols="12"
        md="4"
      >
        <VCard color="primary">
          <VCardText class="pa-6 d-flex justify-space-between align-center">
            <div>
              <div class="text-subtitle-1 text-white mb-1">
                Total Referrals
              </div>
              <div class="text-h4 font-weight-bold text-white">
                {{ totalSignups }} Signups
              </div>
            </div>
            <VIcon
              icon="tabler-users"
              size="48"
              class="opacity-50 text-white"
            />
          </VCardText>
        </VCard>
      </VCol>
      <VCol
        cols="12"
        md="4"
      >
        <VCard color="success">
          <VCardText class="pa-6 d-flex justify-space-between align-center">
            <div>
              <div class="text-subtitle-1 text-white mb-1">
                Total Commission Paid
              </div>
              <div class="text-h4 font-weight-bold text-white">
                {{ formatCurrency(totalCommission) }}
              </div>
            </div>
            <VIcon
              icon="tabler-currency-dollar"
              size="48"
              class="opacity-50 text-white"
            />
          </VCardText>
        </VCard>
      </VCol>
      <VCol
        v-if="!isCustomer"
        cols="12"
        md="4"
      >
        <!-- Settings Form snippet inline -->
        <VCard>
          <VCardText class="pa-4">
            <div class="text-subtitle-1 font-weight-medium mb-3">
              Global Reward Amount
            </div>
            <div class="d-flex align-center">
              <VTextField
                v-model.number="globalRewardAmount"
                prefix="₱"
                label="Per Signup"
                placeholder="15"
                class="mr-4"
                hide-details
                density="compact"
              />
              <VBtn
                color="primary"
                :loading="isSubmitting"
                @click="saveSettings"
              >
                Save
              </VBtn>
            </div>
            <div class="text-caption mt-2 text-medium-emphasis">
              This updates the amount credited to users
              for each successful sign up.
            </div>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <VCard>
      <VCardText class="d-flex align-center justify-between flex-wrap gap-4">
        <VCardTitle class="px-0 py-0">
          {{ isCustomer ? 'My Referrals' : 'Referrer Directory' }}
        </VCardTitle>
        <VSpacer />
        <div style="width: 300px;">
          <VTextField
            v-model="search"
            label="Search User or Code"
            variant="outlined"
            hide-details
            prepend-inner-icon="tabler-search"
            density="compact"
          />
        </div>
      </VCardText>

      <VDataTable
        :headers="headers"
        :items="referralData"
        :search="search"
        :loading="loading"
        hover
      >
        <template #item.referralCode="{ item }">
          <VChip
            variant="tonal"
            class="font-weight-bold"
            @click="copyCode(item.referralLink || item.referralCode)"
          >
            {{ item.referralCode }}
            <VIcon
              icon="tabler-copy"
              size="x-small"
              class="ml-2"
            />
          </VChip>
        </template>

        <template #item.commissionEarned="{ item }">
          <span class="font-weight-bold text-success">{{ formatCurrency(item.commissionEarned) }}</span>
        </template>

        <template #item.status="{ item }">
          <VChip
            :color="resolveStatusColor(item.status)"
            size="small"
          >
            {{ item.status }}
          </VChip>
        </template>

        <template #item.actions="{ item }">
          <IconBtn @click="viewDetails(item)">
            <VIcon icon="tabler-eye" />
          </IconBtn>
        </template>
      </VDataTable>
    </VCard>

    <MessageDialog
      v-model:is-dialog-visible="isMessageDialogVisible"
      :title="messageTitle"
      :message="messageContent"
      :color="messageColor"
      :icon="messageIcon"
    />
  </div>
</template>
