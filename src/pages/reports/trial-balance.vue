<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { $api } from '@/utils/api'

definePage({
  meta: {
    layout: 'default',
    title: 'Trial Balance',
  },
})

const loading = ref(true)
const downloading = ref(false)

const today = new Date()
const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
const startDate = ref(firstDayOfMonth.toISOString().split('T')[0])
const endDate = ref(today.toISOString().split('T')[0])

interface TrialBalanceLine {
  id: number
  code: string
  name: string
  type: string
  debit: number | null
  credit: number | null
}

const reportData = ref<TrialBalanceLine[]>([])
const _isBalanced = ref(true)

const fetchReport = async () => {
  try {
    loading.value = true

    const response = await $api('/reports/trial-balance', {
      query: {
        start_date: startDate.value,
        end_date: endDate.value,
      },
    })

    if (response?.data) {
      reportData.value = response.data.accounts || []
      _isBalanced.value = response.data.is_balanced
      if (response.data.start_date)
        startDate.value = response.data.start_date
      if (response.data.end_date)
        endDate.value = response.data.end_date
    }
  }
  catch (error) {
    console.error('Failed to load trial balance', error)
  }
  finally {
    loading.value = false
  }
}

const totalDebit = computed(() => {
  return reportData.value.reduce((sum, item) => sum + (item.debit || 0), 0)
})

const totalCredit = computed(() => {
  return reportData.value.reduce((sum, item) => sum + (item.credit || 0), 0)
})

const isBalanced = computed(() => {
  return _isBalanced.value
})

onMounted(() => {
  fetchReport()
})

const handleFilter = () => {
  fetchReport()
}

const downloadPDF = async () => {
  try {
    downloading.value = true

    const url = `/reports/trial-balance/export?start_date=${startDate.value}&end_date=${endDate.value}`
    const token = useCookie('accessToken').value || localStorage.getItem('accessToken')

    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}${url}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/pdf',
      },
    })

    if (!response.ok)
      throw new Error('Network response was not ok')

    const blob = await response.blob()
    const downloadUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = downloadUrl
    link.setAttribute('download', `trial-balance-${startDate.value}-to-${endDate.value}.pdf`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(downloadUrl)
  }
  catch (error) {
    console.error('Failed to download PDF:', error)
  }
  finally {
    downloading.value = false
  }
}
</script>

<template>
  <div>
    <div class="mb-6">
      <h2 class="text-h4 font-weight-bold mb-1">
        Trial Balance
      </h2>
      <p class="text-body-2 text-medium-emphasis">
        Verify that total debits equal total credits across all accounts for a specific period.
      </p>
    </div>

    <!-- Filters -->
    <VCard class="mb-6">
      <VCardText>
        <VRow>
          <VCol
            cols="12"
            md="4"
          >
            <AppDateTimePicker
              v-model="startDate"
              label="Start Date"
              prepend-inner-icon="tabler-calendar"
            />
          </VCol>
          <VCol
            cols="12"
            md="4"
          >
            <AppDateTimePicker
              v-model="endDate"
              label="End Date"
              prepend-inner-icon="tabler-calendar"
            />
          </VCol>
          <VCol
            cols="12"
            md="4"
            class="d-flex align-end gap-3 pb-1"
          >
            <VBtn
              color="primary"
              :loading="loading"
              prepend-icon="tabler-report"
              @click="handleFilter"
            >
              Run Report
            </VBtn>

            <VBtn
              color="secondary"
              variant="tonal"
              :loading="downloading"
              prepend-icon="tabler-download"
              @click="downloadPDF"
            >
              Download
            </VBtn>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Report Data -->
    <VCard class="overflow-hidden">
      <VCardText
        v-if="loading"
        class="text-center pa-10"
      >
        <VProgressCircular
          indeterminate
          color="primary"
          size="48"
        />
      </VCardText>

      <template v-else-if="reportData.length > 0">
        <!-- Header -->
        <div class="bg-var-theme-surface border-b pa-8 text-center position-relative">
          <h3 class="text-h4 font-weight-bold mb-2">
            Trial Balance
          </h3>
          <div class="text-subtitle-1 text-medium-emphasis">
            {{ startDate }} to {{ endDate }}
          </div>

          <VAlert
            v-if="!isBalanced"
            type="error"
            variant="tonal"
            class="mt-4 text-left mx-auto"
            style="max-width: 500px;"
          >
            Warning: The trial balance is out of balance.
          </VAlert>
        </div>

        <div class="report-section px-4 py-4">
          <VTable class="text-no-wrap ledger-table">
            <thead class="bg-var-theme-surface border-b">
              <tr>
                <th
                  class="text-uppercase text-caption font-weight-bold"
                  style="width: 15%;"
                >
                  Account
                  Code
                </th>
                <th
                  class="text-uppercase text-caption font-weight-bold"
                  style="width: 45%;"
                >
                  Account
                  Name
                </th>
                <th
                  class="text-uppercase text-caption font-weight-bold text-right"
                  style="width: 20%;"
                >
                  Debit
                </th>
                <th
                  class="text-uppercase text-caption font-weight-bold text-right"
                  style="width: 20%;"
                >
                  Credit
                </th>
              </tr>
            </thead>
            <tbody>
              <!-- Account Rows -->
              <tr
                v-for="item in reportData"
                :key="item.id"
              >
                <td class="py-3 px-4 text-medium-emphasis font-weight-medium">
                  {{ item.code }}
                </td>
                <td class="py-3 px-4 font-weight-medium">
                  {{ item.name }}
                  <VChip
                    size="x-small"
                    variant="tonal"
                    class="ml-2"
                    color="secondary"
                  >
                    {{ item.type }}
                  </VChip>
                </td>
                <td class="py-3 px-4 text-right">
                  <span v-if="item.debit">₱{{ item.debit.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</span>
                </td>
                <td class="py-3 px-4 text-right">
                  <span v-if="item.credit">₱{{ item.credit.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</span>
                </td>
              </tr>
            </tbody>
            <tfoot class="bg-var-theme-surface">
              <tr>
                <td
                  colspan="2"
                  class="text-right py-4 px-4 font-weight-bold text-uppercase text-h6"
                >
                  Totals
                </td>
                <td
                  class="text-right py-4 px-4 font-weight-bold text-h6"
                  :class="isBalanced ? 'text-success' : 'text-error'"
                >
                  ₱{{ totalDebit.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                </td>
                <td
                  class="text-right py-4 px-4 font-weight-bold text-h6"
                  :class="isBalanced ? 'text-success' : 'text-error'"
                >
                  ₱{{ totalCredit.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                </td>
              </tr>
            </tfoot>
          </VTable>
        </div>
      </template>

      <VCardText
        v-else
        class="text-center pa-10 text-medium-emphasis"
      >
        <VIcon
          icon="tabler-file-off"
          size="64"
          color="secondary"
          class="mb-4 opacity-50"
        />
        <div class="text-h6 mb-2">
          No Data Available
        </div>
        <p>There are no accounts with balances in the selected period.</p>
      </VCardText>
    </VCard>
  </div>
</template>

<style scoped>
.ledger-table th,
.ledger-table td {
    white-space: nowrap;
}

.report-section {
    max-width: 1000px;
    margin: 0 auto;
}

tfoot td {
    border-top: 2px solid rgba(var(--v-theme-primary), 0.5) !important;
}
</style>
