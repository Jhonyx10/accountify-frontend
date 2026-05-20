<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { $api } from '@/utils/api'
import { useModulePermission } from '@/plugins/casl/index'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'

definePage({
  meta: {
    title: 'Bank Accounts',
  },
})

const { canManage } = useModulePermission()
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
const showMoreCards = ref(false)
const isDeleteDialogVisible = ref(false)
const accountToDelete = ref<number | null>(null)

// Table headers
const headers = [
  { title: 'Bank Name', key: 'bank_name', sortable: true },
  { title: 'Account Holder', key: 'holder_name', sortable: true },
  { title: 'Account Number', key: 'account_number', sortable: false },
  { title: 'Linked Account', key: 'chart_account', sortable: false },
  { title: 'Current Balance', key: 'current_balance', sortable: true, align: 'end' as const },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Asset accounts have codes starting with '1' (1000, 1010, 1200, 1400…)
const isAsset = (account: BankAccount) => String(account.chart_account?.code ?? '').startsWith('1')

// Sort: Asset-linked accounts first, then the rest
const sortedAccounts = computed<BankAccount[]>(() => {
  const assets = accounts.value.filter(isAsset)
  const others = accounts.value.filter(a => !isAsset(a))

  return [...assets, ...others]
})

// First 3 are always visible; the rest are behind "Show More"
const firstCards = computed(() => sortedAccounts.value.slice(0, 3))
const moreCards = computed(() => sortedAccounts.value.slice(3))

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

const confirmDelete = (id: number) => {
  accountToDelete.value = id
  isDeleteDialogVisible.value = true
}

const handleDelete = async (confirmed: boolean) => {
  if (confirmed && accountToDelete.value) {
    try {
      await $api(`/bank-accounts/${accountToDelete.value}`, { method: 'DELETE' })
      fetchAccounts()
    }
    catch (e: any) {
      console.error('Error deleting bank account:', e)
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
          :disabled="!canManage('bank accounts')"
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
    <div
      v-if="!loading"
      class="mb-6"
    >
      <!-- First 3 cards (assets first) -->
      <VRow class="mb-2">
        <VCol
          v-for="account in firstCards"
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
                <div
                  class="text-h4 font-weight-bold"
                  :class="account.current_balance >= 0 ? 'text-success' : 'text-error'"
                >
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

      <!-- Show More toggle -->
      <div v-if="moreCards.length">
        <VBtn
          variant="text"
          size="small"
          :prepend-icon="showMoreCards ? 'tabler-chevron-up' : 'tabler-chevron-down'"
          color="secondary"
          class="mb-2"
          @click="showMoreCards = !showMoreCards"
        >
          {{ showMoreCards ? 'Show Less' : `Show More (${moreCards.length} more account${moreCards.length > 1 ? 's'
            : ''})` }}
        </VBtn>

        <VExpandTransition>
          <VRow v-if="showMoreCards">
            <VCol
              v-for="account in moreCards"
              :key="`card-more-${account.id}`"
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
                    <div
                      class="text-h4 font-weight-bold"
                      :class="account.current_balance >= 0 ? 'text-success' : 'text-error'"
                    >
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
        </VExpandTransition>
      </div>
    </div>

    <!-- Data Table Ledger -->
    <VCard title="Ledger Overview">
      <VDataTable
        :headers="headers"
        :items="sortedAccounts"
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
            :disabled="!canManage('bank accounts')"
          />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            :disabled="!canManage('bank accounts')"
            @click="confirmDelete(item.id)"
          />
        </template>
      </VDataTable>
    </VCard>

    <ConfirmDialog
      v-model:is-dialog-visible="isDeleteDialogVisible"
      confirmation-question="Are you sure you want to delete this account?"
      @confirm="handleDelete"
    />
  </div>
</template>
