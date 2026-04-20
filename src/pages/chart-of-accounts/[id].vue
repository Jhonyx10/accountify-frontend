<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { $api } from '@/utils/api'

definePage({
  meta: {
    title: 'Account Ledger',
    navActiveLink: 'chart-of-accounts',
  },
})

const route = useRoute()
const accountId = route.params.id as string

const loading = ref(true)
const account = ref<any>(null)
const ledgerData = ref<any[]>([])
const currentBalance = ref<number>(0)
const dateFrom = ref<string>('')
const dateTo = ref<string>('')

const headers = [
  { title: 'Date', key: 'date', sortable: true },
  { title: 'Reference', key: 'reference', sortable: true },
  { title: 'Description', key: 'description', sortable: false },
  { title: 'Debit', key: 'debit', sortable: false, align: 'end' as const },
  { title: 'Credit', key: 'credit', sortable: false, align: 'end' as const },
  { title: 'Running Balance', key: 'balance', sortable: false, align: 'end' as const },
]

const fetchLedger = async () => {
  try {
    loading.value = true
    const response = await $api(`/chart-of-accounts/${accountId}/ledger`, {
      query: {
        date_from: dateFrom.value || undefined,
        date_to: dateTo.value || undefined,
      },
    })
    
    account.value = response.account
    ledgerData.value = response.data || []
    currentBalance.value = response.current_balance || 0
  } catch (error) {
    console.error('Error fetching ledger:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchLedger()
})

const handleFilter = () => {
  fetchLedger()
}

const formatCurrency = (amount: number) => {
  if (amount == null) return ''
  return `₱${Number(amount).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const getTypeColor = (type: string) => {
  const map: Record<string, string> = {
    Asset: 'info',
    Liability: 'warning',
    Equity: 'primary',
    Income: 'success',
    Expense: 'error',
  }
  return map[type] || 'secondary'
}
</script>

<template>
  <div>
    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <VBtn
          variant="text"
          prepend-icon="tabler-arrow-left"
          to="/chart-of-accounts"
          class="mb-2 px-0 text-medium-emphasis"
          density="comfortable"
        >
          Back to Accounts
        </VBtn>
        <h2 class="text-h4 font-weight-bold mb-1">
          Account Ledger
        </h2>
        <p class="text-body-2 text-medium-emphasis" v-if="account">
          Audit trail and running balance history
        </p>
      </div>
      <div>
        <VBtn
          color="primary"
          variant="tonal"
          prepend-icon="tabler-download"
        >
          Export
        </VBtn>
      </div>
    </div>

    <VRow>
      <!-- Account Summary Card -->
      <VCol cols="12" md="4">
        <VCard :loading="loading" class="h-100">
          <VCardItem v-if="account">
            <VCardTitle class="text-h5 font-weight-bold">
              {{ account.code }} - {{ account.name }}
            </VCardTitle>
            <VCardSubtitle>
              <VChip size="small" :color="getTypeColor(account.type?.name)" class="mt-2">{{ account.type?.name || account.type }}</VChip>
              <span class="ml-2 text-caption" v-if="account.sub_type?.name">{{ account.sub_type.name }}</span>
            </VCardSubtitle>
          </VCardItem>
          
          <VCardText v-if="account" class="pt-4">
            <div class="text-overline mb-1">Current Balance</div>
            <div class="text-h3 font-weight-bold text-primary mb-4">
              {{ formatCurrency(currentBalance) }}
            </div>

            <VDivider class="mb-4" />
            <div class="d-flex justify-space-between text-body-2 mb-2">
              <span class="text-medium-emphasis">Status</span>
              <VChip size="x-small" :color="account.is_enabled ? 'success' : 'secondary'">
                {{ account.is_enabled ? 'Active' : 'Disabled' }}
              </VChip>
            </div>
            <div class="d-flex justify-space-between text-body-2 mb-2" v-if="account.description">
              <span class="text-medium-emphasis">Description</span>
              <span class="text-truncate" style="max-width: 150px;" :title="account.description">{{ account.description }}</span>
            </div>
          </VCardText>
        </VCard>
      </VCol>

      <!-- Ledger Transactions -->
      <VCol cols="12" md="8">
        <VCard>
          <VCardItem class="pb-4">
            <VCardTitle>Transactions History</VCardTitle>
            <template #append>
              <div class="d-flex gap-2">
                <div style="width: 150px">
                  <VTextField
                    v-model="dateFrom"
                    type="date"
                    label="From"
                    density="compact"
                    hide-details
                    @change="handleFilter"
                  />
                </div>
                <div style="width: 150px">
                  <VTextField
                    v-model="dateTo"
                    type="date"
                    label="To"
                    density="compact"
                    hide-details
                    @change="handleFilter"
                  />
                </div>
              </div>
            </template>
          </VCardItem>

          <VDataTable
            :headers="headers"
            :items="ledgerData"
            :loading="loading"
            items-per-page="15"
            hover
          >
            <template #item.date="{ item }">
              <span class="text-no-wrap">{{ item.date }}</span>
            </template>
            
            <template #item.reference="{ item }">
              <RouterLink
                v-if="item.journal_id"
                :to="`/journal-entries/${item.journal_id}`"
                class="font-weight-medium text-primary text-decoration-none"
              >
                {{ item.reference || 'JE-'+item.journal_id }}
              </RouterLink>
              <span v-else class="font-weight-medium">{{ item.reference }}</span>
            </template>

            <template #item.debit="{ item }">
              <span :class="{'font-weight-medium text-error': item.debit > 0, 'text-disabled': item.debit == 0}">
                {{ item.debit > 0 ? formatCurrency(item.debit) : '-' }}
              </span>
            </template>

            <template #item.credit="{ item }">
              <span :class="{'font-weight-medium text-success': item.credit > 0, 'text-disabled': item.credit == 0}">
                {{ item.credit > 0 ? formatCurrency(item.credit) : '-' }}
              </span>
            </template>

            <template #item.balance="{ item }">
              <strong class="text-no-wrap">{{ formatCurrency(item.balance) }}</strong>
            </template>
          </VDataTable>
        </VCard>
      </VCol>
    </VRow>
  </div>
</template>
