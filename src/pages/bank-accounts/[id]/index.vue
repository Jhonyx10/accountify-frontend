<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { $api } from '@/utils/api'
import { useModulePermission } from '@/plugins/casl/index'

definePage({
  meta: {
    layout: 'default',
    title: 'Account Details',
  },
})

const { canManage } = useModulePermission('bank accounts')
const route = useRoute()
const loading = ref(true)

interface BankAccount {
  id: number
  bank_name: string
  holder_name: string
  account_number: string
  current_balance: number
  initial_balance: number
  contact_number: string | null
  bank_address: string | null
  status: string
  created_at: string
}

// Mock Transactions
interface Transaction {
  id: number
  date: string
  description: string
  reference: string
  amount: number
  type: 'Credit' | 'Debit'
}

const account = ref<any>(null)
const transactions = ref<any[]>([])

const fetchAccountDetails = async () => {
  try {
    loading.value = true

    const response: any = await $api(`/bank-accounts/${route.params.id}`)

    account.value = response.data || response

    // Load journal items as transaction history via chart account
    if (account.value?.chart_account_id) {
      const jeResponse: any = await $api('/journal-items', {
        params: { account: account.value.chart_account_id, per_page: 10 },
      }).catch(() => null)

      if (jeResponse) {
        const items = jeResponse.data || jeResponse

        transactions.value = items.map((item: any) => ({
          id: item.id,
          date: item.created_at || '',
          description: item.description || 'Journal Entry',
          reference: item.journal ? `JE-${String(item.journal).padStart(4, '0')}` : '—',
          amount: Math.max(Number(item.debit) || 0, Number(item.credit) || 0),
          type: Number(item.debit) > 0 ? 'Debit' : 'Credit',
        }))
      }
    }
  }
  catch (error) {
    console.error('Error fetching account details:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchAccountDetails()
})

const transactionHeaders = [
  { title: 'Date', key: 'date' },
  { title: 'Description', key: 'description' },
  { title: 'Reference', key: 'reference' },
  { title: 'Amount', key: 'amount', align: 'end' },
]

const totalBalance = computed(() => account.value?.current_balance ?? 0)

const getStatusColor = (status: string) => {
  return status === 'Active' ? 'success' : 'warning'
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Account Details
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          View banking information and recent activity
        </p>
      </div>
      <div class="d-flex gap-4">
        <VBtn
          color="secondary"
          variant="tonal"
          prepend-icon="tabler-arrow-left"
          to="/bank-accounts"
        >
          Back
        </VBtn>
        <VBtn
          v-if="account && canManage"
          color="primary"
          variant="tonal"
          prepend-icon="tabler-edit"
          :to="`/bank-accounts/${account.id}/edit`"
        >
          Edit Account
        </VBtn>
      </div>
    </div>

    <!-- Content Skeleton -->
    <VRow v-if="loading">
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

    <div v-else-if="account">
      <VRow>
        <!-- High Level Stats -->
        <VCol
          cols="12"
          md="4"
        >
          <VCard class="h-100 position-relative overflow-hidden">
            <div
              class="position-absolute"
              style="top: 0; left: 0; width: 4px; height: 100%;"
              :class="account.status === 'Active' ? 'bg-success' : 'bg-warning'"
            />
            <VCardText class="pa-6">
              <div class="d-flex justify-space-between align-center mb-6">
                <VAvatar
                  size="54"
                  color="primary"
                  variant="tonal"
                  rounded
                >
                  <VIcon
                    icon="tabler-building-bank"
                    size="28"
                  />
                </VAvatar>
                <VChip
                  :color="getStatusColor(account.status)"
                  size="small"
                >
                  {{ account.status }}
                </VChip>
              </div>

              <h3 class="text-h5 font-weight-bold mb-1">
                {{ account.bank_name }}
              </h3>
              <p class="text-body-2 text-medium-emphasis mb-6">
                Account: {{ account.account_number }}
              </p>

              <div class="mb-6">
                <div class="text-caption text-medium-emphasis text-uppercase font-weight-medium mb-1">
                  Available Balance
                </div>
                <div
                  class="text-h3 font-weight-bold"
                  :class="totalBalance >= 0 ? 'text-success' : 'text-error'"
                >
                  ₱{{ Number(account.current_balance).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                </div>
              </div>

              <VDivider class="mb-4" />

              <VList
                density="compact"
                class="pa-0"
              >
                <VListItem class="px-0">
                  <template #prepend>
                    <VIcon
                      icon="tabler-user"
                      size="20"
                      class="mr-3 text-medium-emphasis"
                    />
                  </template>
                  <VListItemTitle class="font-weight-medium">
                    {{ account.holder_name }}
                  </VListItemTitle>
                  <VListItemSubtitle>Account Holder</VListItemSubtitle>
                </VListItem>

                <VListItem
                  v-if="account.contact_number"
                  class="px-0"
                >
                  <template #prepend>
                    <VIcon
                      icon="tabler-phone"
                      size="20"
                      class="mr-3 text-medium-emphasis"
                    />
                  </template>
                  <VListItemTitle>{{ account.contact_number }}</VListItemTitle>
                  <VListItemSubtitle>Bank Contact</VListItemSubtitle>
                </VListItem>
              </VList>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Details & Activity -->
        <VCol
          cols="12"
          md="8"
        >
          <VCard
            title="Recent Activity"
            class="mb-6"
          >
            <template #append>
              <VBtn
                variant="text"
                color="primary"
                size="small"
                to="/transfers"
              >
                View All Transfers
              </VBtn>
            </template>
            <VCardText class="pa-0">
              <VDataTable
                :headers="transactionHeaders as any"
                :items="transactions"
                :items-per-page="-1"
                hide-default-footer
                class="elevation-0"
              >
                <template #item.amount="{ item }">
                  <span
                    class="font-weight-bold"
                    :class="item.type === 'Credit' ? 'text-success' : ''"
                  >
                    {{ item.type === 'Credit' ? '+' : '-' }}${{ item.amount.toLocaleString('en-PH',
                                                                                           { minimumFractionDigits: 2 }) }}
                  </span>
                </template>
              </VDataTable>
            </VCardText>
          </VCard>

          <VCard title="Institution Data">
            <VCardText>
              <VRow>
                <VCol
                  cols="12"
                  sm="6"
                >
                  <div class="text-caption text-medium-emphasis">
                    Bank Address
                  </div>
                  <div class="font-weight-medium mt-1">
                    {{ account.bank_address || 'Not Provided' }}
                  </div>
                </VCol>
                <VCol
                  cols="12"
                  sm="6"
                >
                  <div class="text-caption text-medium-emphasis">
                    System Integration Date
                  </div>
                  <div class="font-weight-medium mt-1">
                    {{ account.created_at }}
                  </div>
                </VCol>
                <VCol
                  cols="12"
                  sm="6"
                  class="mt-4"
                >
                  <div class="text-caption text-medium-emphasis">
                    Initial Starting Balance
                  </div>
                  <div class="font-weight-medium mt-1">
                    ₱{{ Number(account.opening_balance).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </div>
                </VCol>
              </VRow>
            </VCardText>
          </VCard>
        </VCol>
      </VRow>
    </div>

    <!-- Error State -->
    <VRow v-else>
      <VCol cols="12">
        <VAlert
          color="error"
          variant="tonal"
          icon="tabler-alert-circle"
        >
          Bank account not found.
        </VAlert>
      </VCol>
    </VRow>
  </div>
</template>
