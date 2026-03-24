<script setup lang="ts">
import { $api } from '@/utils/api'
import { onMounted, ref } from 'vue'

definePage({
  meta: {
    title: 'Bank Accounts',
  },
})

interface BankAccount {
  id: number
  bank_name: string
  holder_name: string
  account_number: string
  opening_balance: number
  current_balance: number
  contact_number: string | null
  bank_address: string | null
  chart_account_id: number | null
  chart_account: { id: number; code: string; name: string } | null
  created_at: string
}

const accounts = ref<BankAccount[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)

// Table headers
const headers = [
  { title: 'Bank Name', key: 'bank_name', sortable: true },
  { title: 'Account Holder', key: 'holder_name', sortable: true },
  { title: 'Account Number', key: 'account_number', sortable: false },
  { title: 'Linked Account', key: 'chart_account', sortable: false },
  { title: 'Current Balance', key: 'current_balance', sortable: true, align: 'end' as const },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch accounts
const fetchAccounts = async () => {
  try {
    loading.value = true
    const response: any = await $api('/bank-accounts', {
      params: { page: page.value, per_page: itemsPerPage.value, search: search.value },
    })
    const data = response.data || response
    accounts.value = data
    totalItems.value = response.meta ? response.meta.total : data.length
  }
  catch (error) {
    console.error('Error fetching bank accounts:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchAccounts()
})

const handleSearch = () => {
  page.value = 1
  fetchAccounts()
}

const handleDelete = async (id: number) => {
  if (confirm('Are you sure you want to delete this account?')) {
    try {
      await $api(`/bank-accounts/${id}`, { method: 'DELETE' })
      fetchAccounts()
    }
    catch (e: any) {
      alert(e.response?.data?.message || 'Error deleting bank account')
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
          Bank Accounts
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage your connected corporate and financial accounts
        </p>
      </div>
      <div class="d-flex gap-4">
        <VBtn
          color="secondary"
          variant="tonal"
          prepend-icon="tabler-exchange"
          to="/transfers"
        >
          Transfers Log
        </VBtn>
        <VBtn
          color="primary"
          prepend-icon="tabler-plus"
          to="/bank-accounts/create"
        >
          Add Account
        </VBtn>
      </div>
    </div>

    <!-- Search/Filter -->
    <VCard class="mb-6">
      <VCardText class="d-flex align-center gap-4">
        <VTextField
          v-model="search"
          placeholder="Search by Bank or Account Info..."
          prepend-inner-icon="tabler-search"
          density="compact"
          hide-details
          class="max-w-md"
          clearable
          @keyup.enter="handleSearch"
          @click:clear="handleSearch"
        />
        <VBtn
          color="primary"
          @click="handleSearch"
        >
          Search
        </VBtn>
      </VCardText>
    </VCard>

    <!-- Visual Dashboard Cards -->
    <VRow
      v-if="!loading"
      class="mb-6"
    >
      <VCol
        v-for="account in accounts.slice(0, 3)"
        :key="`card-${account.id}`"
        cols="12"
        md="4"
      >
        <VCard
          elevation="2"
          class="position-relative overflow-hidden"
        >
          <div
            class="position-absolute"
            style="top: 0; left: 0; width: 4px; height: 100%;"
            :class="account.current_balance >= 0 ? 'bg-success' : 'bg-warning'"
          />
          <VCardText class="pa-5">
            <div class="d-flex justify-space-between align-start mb-4">
              <div>
                <h3 class="text-h6 font-weight-bold mb-1">
                  {{ account.bank_name }}
                </h3>
                <div class="text-caption text-medium-emphasis">
                  {{ account.account_number }}
                </div>
              </div>
              <VAvatar
                color="primary"
                variant="tonal"
                rounded
              >
                <VIcon icon="tabler-building-bank" />
              </VAvatar>
            </div>

            <div class="mb-4">
              <div class="text-caption font-weight-medium text-uppercase text-medium-emphasis mb-1">
                Current Balance
              </div>
              <div class="text-h4 font-weight-bold text-success">
                ₱{{ account.current_balance.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
              </div>
            </div>

            <div class="d-flex align-center justify-space-between">
              <VChip
                :color="account.current_balance >= 0 ? 'success' : 'warning'"
                size="x-small"
              >
                {{ account.chart_account ? account.chart_account.code : 'No Ledger' }}
              </VChip>
              <VBtn
                variant="text"
                size="small"
                color="primary"
                append-icon="tabler-arrow-right"
                :to="`/bank-accounts/${account.id}`"
              >
                View Details
              </VBtn>
            </div>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <!-- Data Table Ledger -->
    <VCard title="Ledger Overview">
      <VDataTable
        :headers="headers"
        :items="accounts"
        :loading="loading"
        hide-default-footer
      >
        <template #item.bank_name="{ item }">
          <RouterLink
            :to="`/bank-accounts/${item.id}`"
            class="text-primary font-weight-medium text-decoration-none"
          >
            {{ item.bank_name }}
          </RouterLink>
        </template>

        <template #item.chart_account="{ item }">
          <span class="text-caption">
            {{ item.chart_account ? `${item.chart_account.code} - ${item.chart_account.name}` : '—' }}
          </span>
        </template>

        <template #item.current_balance="{ item }">
          <strong :class="item.current_balance >= 0 ? 'text-success' : 'text-error'">
            ₱{{ Number(item.current_balance).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
          </strong>
        </template>

        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-eye"
            variant="text"
            size="small"
            color="info"
            :to="`/bank-accounts/${item.id}`"
          />
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :to="`/bank-accounts/${item.id}/edit`"
          />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            @click="handleDelete(item.id)"
          />
        </template>
      </VDataTable>
    </VCard>
  </div>
</template>
