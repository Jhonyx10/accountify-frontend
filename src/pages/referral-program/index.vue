<script setup lang="ts">
import { computed, ref } from 'vue'

definePage({
  meta: {
    title: 'Referral Program Tracker',
  },
})

const loading = ref(false)
const search = ref('')

const referralData = ref([
  { id: 1, referrerName: 'Alice Johnson', referralCode: 'ALCJOH', signedUpCount: 15, commissionEarned: 150.00, status: 'Active' },
  { id: 2, referrerName: 'Bob Smith', referralCode: 'BOBSMI', signedUpCount: 4, commissionEarned: 40.00, status: 'Active' },
  { id: 3, referrerName: 'Charlie Davis', referralCode: 'CHADAV', signedUpCount: 0, commissionEarned: 0.00, status: 'Inactive' },
])

const headers = [
  { title: 'Referrer Name', key: 'referrerName', sortable: true },
  { title: 'Referral Code', key: 'referralCode', align: 'center' as const },
  { title: 'Signups', key: 'signedUpCount', align: 'end' as const },
  { title: 'Commission Earned', key: 'commissionEarned', align: 'end' as const },
  { title: 'Status', key: 'status', align: 'center' as const },
  { title: 'Actions', key: 'actions', sortable: false, align: 'center' as const },
]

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
  alert(`Copied ${code} to clipboard`)
}

const formatCurrency = (value: number) => {
  if (value === 0)
    return '-'

  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value)
}

const viewDetails = (item: any) => {
  alert(`View Details: ${item.referrerName}`)
}

const isSubmitting = ref(false)
const globalRewardAmount = ref(15)

const saveSettings = () => {
  isSubmitting.value = true
  setTimeout(() => {
    isSubmitting.value = false
    alert('Global Reward Settings Saved.')
  }, 600)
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
          Referrer Directory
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
            @click="copyCode(item.referralCode)"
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
  </div>
</template>
