<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { $api } from '@/utils/api'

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
    const response = await $api(`/write-checks/${route.params.id}`)
    const data = response.data ?? response
    check.value = {
      ...data,
      splits: (data.items || []).map((i: any) => ({
        account_id: i.chart_of_account_id,
        account_name: i.account_name ?? '—',
        amount: i.amount,
        description: i.description,
      })),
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

const printCheck = () => window.print()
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
          variant="tonal"
          color="secondary"
          to="/write-checks"
        >
          Back
        </VBtn>
        <VBtn
          v-if="check"
          color="primary"
          prepend-icon="tabler-edit"
          :to="`/write-checks/${check.id}/edit`"
        >
          Edit Check
        </VBtn>
        <VBtn
          v-if="check"
          color="info"
          prepend-icon="tabler-printer"
          @click="printCheck"
        >
          Print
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

    <!-- PRINT-ONLY CHECK VOUCHER TEMPLATE (teleported to body) -->
    <Teleport to="body">
      <div
        v-if="check"
        class="check-voucher-print"
      >
        <!-- Series / Check Number -->
        <div class="cv-series">
          Series No: {{ check.check_number }}
        </div>

        <h1 class="cv-title">
          CHECK VOUCHER
        </h1>

        <!-- Payee Row -->
        <table class="cv-payee-table">
          <tbody>
            <tr>
              <td class="cv-label" rowspan="2">
                PAYEE:
              </td>
              <td class="cv-payee-name" rowspan="2">
                <div class="payee-name">
                  {{ check.payee || '—' }}
                </div>
                <div class="payee-address">
                  {{ check.address || '' }}
                </div>
              </td>
              <td class="cv-label">
                DATE:
              </td>
              <td class="cv-value">
                {{ check.check_date }}
              </td>
            </tr>
            <tr>
              <td class="cv-label">
                TERMS:
              </td>
              <td class="cv-value">
                {{ check.terms || '—' }}
              </td>
            </tr>
          </tbody>
        </table>

        <!-- For Payment Section -->
        <div class="cv-payment-header">
          For Payment of the Following:
        </div>
        <table class="cv-items-table">
          <thead>
            <tr>
              <th class="cv-th-account">
                Account
              </th>
              <th class="cv-th-description">
                Description
              </th>
              <th class="cv-th-amount">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(split, i) in check.splits"
              :key="i"
            >
              <td>{{ split.account_name || '—' }}</td>
              <td>{{ split.description || '-' }}</td>
              <td class="cv-amount-cell">
                ₱{{ Number(split.amount).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
              </td>
            </tr>
            <tr
              v-for="n in Math.max(0, 3 - (check.splits?.length || 0))"
              :key="'empty-' + n"
            >
              <td>&nbsp;</td>
              <td />
              <td />
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td
                colspan="2"
                class="cv-total-label"
              >
                TOTAL:
              </td>
              <td class="cv-amount-cell cv-total-amount">
                ₱{{ check.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
              </td>
            </tr>
          </tfoot>
        </table>

        <!-- Bottom Row -->
        <table class="cv-bottom-table">
          <tbody>
            <tr>
              <td class="cv-bottom-cell">
                <div class="cv-bottom-label">
                  Check No
                </div>
                <div class="cv-bottom-value">
                  {{ check.check_number }}
                </div>
              </td>
              <td class="cv-bottom-cell">
                <div class="cv-bottom-label">
                  Check Date
                </div>
                <div class="cv-bottom-value">
                  {{ check.check_date }}
                </div>
              </td>
              <td class="cv-bottom-cell">
                <div class="cv-bottom-label">
                  Check Amount
                </div>
                <div class="cv-bottom-value">
                  ₱{{ check.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                </div>
              </td>
              <td class="cv-sig-cell">
                <div class="cv-sig-name">
                  Prepared by:
                </div>
                <div class="cv-sig-line" />
                <div class="cv-sig-sub">
                  Signature over printed name
                </div>
              </td>
              <td class="cv-sig-cell">
                <div class="cv-sig-name">
                  Approved by:
                </div>
                <div class="cv-sig-line" />
                <div class="cv-sig-sub">
                  Signature over printed name
                </div>
              </td>
            </tr>
            <tr>
              <td
                colspan="3"
                class="cv-bottom-cell"
              />
              <td class="cv-sig-cell">
                <div class="cv-sig-name">
                  Checked by:
                </div>
                <div class="cv-sig-line" />
              </td>
              <td class="cv-sig-cell">
                <div class="cv-sig-name">
                  Payment received by:
                </div>
                <div class="cv-sig-line" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </Teleport>
  </div>
</template>

<style>
/* Hidden on screen always */
.check-voucher-print {
  display: none;
}

@media print {
  @page {
    size: landscape;
    margin: 10mm 12mm;
  }

  /* Hide all direct children of body (the Vue app shell) */
  body > *:not(.check-voucher-print) {
    display: none !important;
  }

  /* Show the teleported voucher */
  .check-voucher-print {
    display: block !important;
    font-family: Arial, sans-serif;
    font-size: 11px;
    color: #000;
    width: 100%;
  }

  .cv-series {
    text-align: right;
    font-size: 10px;
    margin-bottom: 4px;
  }

  .cv-title {
    text-align: center;
    font-size: 16px;
    font-weight: bold;
    letter-spacing: 2px;
    margin: 6px 0 10px;
  }

  /* Payee table */
  .cv-payee-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 10px;
  }

  .cv-payee-table td {
    border: 1px solid #000;
    padding: 4px 8px;
  }

  .cv-label {
    background: #f0f0f0;
    font-weight: bold;
    width: 70px;
    text-align: center;
  }

  .cv-payee-name {
    width: 55%;
  }

  .payee-name {
    font-weight: bold;
    font-size: 13px;
    text-align: center;
  }

  .payee-address {
    text-align: center;
    font-size: 10px;
  }

  .cv-value {
    padding-left: 10px;
  }

  /* Payment section */
  .cv-payment-header {
    background: #e0e0e0;
    font-weight: bold;
    padding: 4px 8px;
    border: 1px solid #000;
    border-bottom: none;
    font-size: 11px;
  }

  .cv-items-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 10px;
  }

  .cv-items-table th,
  .cv-items-table td {
    border: 1px solid #000;
    padding: 3px 8px;
  }

  .cv-th-account {
    width: 25%;
    text-align: left;
  }

  .cv-th-description {
    width: 60%;
    text-align: left;
  }

  .cv-th-amount {
    width: 15%;
    text-align: right;
  }

  .cv-amount-cell {
    text-align: right;
  }

  .cv-total-label {
    text-align: right;
    font-weight: bold;
    padding-right: 12px;
  }

  .cv-total-amount {
    font-weight: bold;
  }

  /* Bottom table */
  .cv-bottom-table {
    width: 100%;
    border-collapse: collapse;
  }

  .cv-bottom-cell {
    border: 1px solid #000;
    padding: 4px 8px;
    width: 18%;
    vertical-align: top;
  }

  .cv-bottom-label {
    font-size: 9px;
    color: #555;
  }

  .cv-bottom-value {
    font-weight: bold;
    font-size: 11px;
  }

  .cv-sig-cell {
    border: 1px solid #000;
    padding: 4px 12px;
    text-align: center;
    vertical-align: bottom;
    width: 23%;
  }

  .cv-sig-name {
    font-weight: bold;
    font-size: 10px;
    margin-bottom: 18px;
  }

  .cv-sig-line {
    border-top: 1px solid #000;
    width: 80%;
    margin: 0 auto 2px;
  }

  .cv-sig-sub {
    font-size: 8px;
    color: #666;
  }
}
</style>
