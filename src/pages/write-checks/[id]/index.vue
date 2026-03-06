<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

definePage({
  meta: {
    layout: 'default',
    title: 'Check Details',
  },
})

const route = useRoute()
const loading = ref(true)

interface AccountSplit {
  account_id: number
  account_name: string
  amount: number
  description: string
}

interface WriteCheck {
  id: number
  transaction_date: string
  check_date: string
  terms: string
  check_number: string
  payee: string | null
  payee_id: number | null
  amount: number
  amount_in_words: string
  address: string
  bank_account: string
  bank_account_id: number
  status: string
  description: string
  created_at: string
  splits: AccountSplit[]
}

const check = ref<WriteCheck | null>(null)

const fetchCheckDetails = async () => {
  try {
    loading.value = true

    const checkId = route.params.id

    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 500))

    // Mock data
    check.value = {
      id: Number(checkId),
      transaction_date: '2024-03-24',
      check_date: '2024-03-25',
      terms: 'Net 30',
      check_number: '10045',
      payee: 'Acme Cloud Hosting',
      payee_id: 101,
      amount: 1500.00,
      amount_in_words: 'One thousand five hundred dollars and zero cents',
      address: '123 Cloud Way\nSuite 4B\nSan Francisco, CA 94107',
      bank_account: 'Chase Business',
      bank_account_id: 1,
      status: 'Printed',
      description: 'Q1 server infrastructure payments',
      created_at: '2024-03-24T10:15:00Z',
      splits: [
        { account_id: 1, account_name: '60000 - Operating Expense', amount: 1000.00, description: 'Core Hosting' },
        { account_id: 1, account_name: '60000 - Operating Expense', amount: 500.00, description: 'CDN Allocation' },
      ],
    }
  }
  catch (error) {
    console.error('Error fetching check details:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCheckDetails()
})

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    Cleared: 'success',
    Printed: 'primary',
    Voided: 'error',
    Draft: 'warning',
  }

  return map[status] || 'secondary'
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Check #{{ check?.check_number || '...' }}
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Details of the issued paper disbursement
        </p>
      </div>
      <div class="d-flex gap-4">
        <VBtn
          v-if="check"
          color="warning"
          variant="tonal"
          prepend-icon="tabler-edit"
          :to="`/write-checks/${check.id}/edit`"
        >
          Edit Check
        </VBtn>
        <VBtn
          v-if="check"
          color="primary"
          prepend-icon="tabler-printer"
          @click="() => { /* Trigger print */ }"
        >
          Print
        </VBtn>
        <VBtn
          color="secondary"
          variant="tonal"
          prepend-icon="tabler-arrow-left"
          to="/write-checks"
        >
          Back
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

    <div v-else-if="check">
      <!-- Standard details grid -->
      <VRow
        justify="center"
        class="mb-6"
      >
        <VCol
          cols="12"
          lg="10"
        >
          <VCard>
            <VCardText class="pa-6">
              <VRow>
                <VCol
                  cols="12"
                  md="6"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Source Bank Account
                  </div>
                  <div class="text-body-1 font-weight-medium">
                    {{ check.bank_account }}
                  </div>
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Payee
                  </div>
                  <div class="text-body-1 font-weight-medium">
                    {{ check.payee || '—' }}
                  </div>
                </VCol>

                <VCol
                  cols="12"
                  md="4"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Transaction Date
                  </div>
                  <div class="text-body-1">
                    {{ check.transaction_date }}
                  </div>
                </VCol>
                <VCol
                  cols="12"
                  md="4"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Check Date
                  </div>
                  <div class="text-body-1">
                    {{ check.check_date }}
                  </div>
                </VCol>
                <VCol
                  cols="12"
                  md="4"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Terms
                  </div>
                  <div class="text-body-1">
                    {{ check.terms }}
                  </div>
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Amount
                  </div>
                  <div class="text-body-1 font-weight-bold text-success">
                    ₱{{
                      check.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </div>
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Amount in Words
                  </div>
                  <div class="text-body-1">
                    {{ check.amount_in_words || '—' }}
                  </div>
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Address
                  </div>
                  <div
                    class="text-body-1"
                    style="white-space: pre-wrap;"
                  >
                    {{ check.address || '—' }}
                  </div>
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Description / Memo
                  </div>
                  <div class="text-body-1">
                    {{ check.description || '—' }}
                  </div>
                </VCol>
              </VRow>
            </VCardText>
          </VCard>
        </VCol>
      </VRow>

      <!-- Metadata tracking -->
      <VRow justify="center">
        <VCol
          cols="12"
          lg="10"
        >
          <VCard title="Ledger Meta Data">
            <VCardText>
              <VRow>
                <VCol
                  cols="12"
                  sm="4"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Drawn From Account
                  </div>
                  <RouterLink
                    :to="`/bank-accounts/${check.bank_account_id}`"
                    class="font-weight-medium text-primary text-decoration-none"
                  >
                    <VIcon
                      icon="tabler-building-bank"
                      size="small"
                      class="mr-1"
                    />
                    {{ check.bank_account }}
                  </RouterLink>
                </VCol>

                <VCol
                  cols="12"
                  sm="4"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Total Categories
                  </div>
                  <VChip
                    size="small"
                    color="secondary"
                    variant="tonal"
                  >
                    {{ check.splits?.length || 1 }} Accounts Affected
                  </VChip>
                </VCol>

                <VCol
                  cols="12"
                  sm="4"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Current Status
                  </div>
                  <VChip
                    size="small"
                    :color="getStatusColor(check.status)"
                    class="text-uppercase font-weight-bold"
                  >
                    {{ check.status }}
                  </VChip>
                </VCol>
              </VRow>
            </VCardText>

            <VDivider />

            <!-- Account Distributions Table -->
            <div v-if="check.splits && check.splits.length > 0">
              <VCardTitle class="px-4 py-3 bg-var-theme-surface text-subtitle-1 border-b">
                Account Distributions
              </VCardTitle>
              <VTable class="text-body-2">
                <thead>
                  <tr>
                    <th class="text-uppercase text-caption font-weight-bold">
                      Account
                    </th>
                    <th class="text-uppercase text-caption font-weight-bold text-end">
                      Amount
                    </th>
                    <th class="text-uppercase text-caption font-weight-bold">
                      Description
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(split, index) in check.splits"
                    :key="index"
                  >
                    <td class="font-weight-medium">
                      {{ split.account_name || '—' }}
                    </td>
                    <td class="text-end">
                      ₱{{ split.amount.toLocaleString('en-PH', {
                        minimumFractionDigits: 2,
                      }) }}
                    </td>
                    <td class="text-medium-emphasis">
                      {{ split.description || '—' }}
                    </td>
                  </tr>
                </tbody>
              </VTable>
            </div>

            <VDivider />

            <VCardText class="d-flex align-center justify-space-between text-caption text-medium-emphasis">
              <span>System Record ID: {{ check.id }}</span>
              <span>Logged At: {{ new Date(check.created_at).toLocaleString() }}</span>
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
          Check record not found.
        </VAlert>
      </VCol>
    </VRow>
  </div>
</template>
