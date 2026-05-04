<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'

definePage({
  meta: {
    layout: 'default',
    title: 'Balance Sheet',
  },
})

const loading = ref(true)
const downloading = ref(false)
const asOfDate = ref(new Date().toISOString().split('T')[0])

interface AccountBalance {
  id: number | string
  name: string
  code: string
  balance: number
}

interface ReportGroup {
  name: string
  total: number
  items: AccountBalance[]
}

const reportData = ref<{
  assets: ReportGroup[]
  liabilities: ReportGroup[]
  equity: ReportGroup[]
  totalAssets: number
  totalLiabilities: number
  totalEquity: number
  totalLiabilitiesAndEquity: number
}>({
  assets: [],
  liabilities: [],
  equity: [],
  totalAssets: 0,
  totalLiabilities: 0,
  totalEquity: 0,
  totalLiabilitiesAndEquity: 0,
})

const isBalanced = ref(true)

const fetchReport = async () => {
  try {
    loading.value = true

    const response = await $api('/reports/balance-sheet', {
      query: { as_of_date: asOfDate.value }
    })

    if (response?.data) {
        reportData.value = {
            assets: response.data.assets || [],
            liabilities: response.data.liabilities || [],
            equity: response.data.equity || [],
            totalAssets: response.data.totalAssets || 0,
            totalLiabilities: response.data.totalLiabilities || 0,
            totalEquity: response.data.totalEquity || 0,
            totalLiabilitiesAndEquity: response.data.totalLiabilitiesAndEquity || 0,
        }
        if (response.data.as_of_date) {
            asOfDate.value = response.data.as_of_date
        }
    }

    isBalanced.value = Math.abs(reportData.value.totalAssets - reportData.value.totalLiabilitiesAndEquity) < 0.01
  }
  catch (error) {
    console.error('Failed to load balance sheet', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchReport()
})

const handleFilter = () => {
  fetchReport()
}

const downloadPDF = async () => {
  try {
    downloading.value = true
    
    // Convert current Date to string in local timezone
    const url = `/reports/balance-sheet/export?as_of_date=${asOfDate.value}`
    
    // We can't use $api directly if it expects JSON, but $api typically uses standard fetch 
    // If $api handles blobs, we can use it, otherwise use direct fetch.
    // Given most $api wrappers parse JSON automatically, we might need a raw fetch or specify responseType.
    // Let's use direct fetch with the auth token.
    const token = useCookie('accessToken').value || localStorage.getItem('accessToken')
    
    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}${url}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/pdf',
      },
    })
    
    if (!response.ok) throw new Error('Network response was not ok')
      
    const blob = await response.blob()
    const downloadUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = downloadUrl
    link.setAttribute('download', `balance-sheet-${asOfDate.value}.pdf`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(downloadUrl)
  } catch (error) {
    console.error('Failed to download PDF:', error)
  } finally {
    downloading.value = false
  }
}
</script>

<template>
  <div>
    <div class="mb-6">
      <h2 class="text-h4 font-weight-bold mb-1">
        Balance Sheet
      </h2>
      <p class="text-body-2 text-medium-emphasis">
        A snapshot of the business's financial position at a specific point in time.
      </p>
    </div>

    <VCard class="mb-6">
      <VCardText class="d-flex gap-4 align-end">
        <div
          style="max-width: 300px;"
          class="flex-grow-1"
        >
          <AppDateTimePicker
            v-model="asOfDate"
            label="As of Date"
            prepend-inner-icon="tabler-calendar"
          />
        </div>
        <VBtn
          color="primary"
          :loading="loading"
          prepend-icon="tabler-report"
          @click="handleFilter"
        >
          Run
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
      </VCardText>
    </VCard>

    <VCard
      v-if="loading"
      class="text-center pa-10"
    >
      <VProgressCircular
        indeterminate
        color="primary"
        size="48"
      />
    </VCard>

    <VCard
      v-else
      class="overflow-hidden"
    >
      <!-- Report Header -->
      <div class="bg-var-theme-surface border-b pa-8 text-center">
        <h3 class="text-h4 font-weight-bold mb-2">
          Balance Sheet
        </h3>
        <div class="text-subtitle-1 text-medium-emphasis">
          As of {{ asOfDate }}
        </div>

        <VAlert
          v-if="!isBalanced"
          type="error"
          variant="tonal"
          class="mt-4 text-left mx-auto"
          style="max-width: 500px;"
        >
          Warning: Discrepancy detected. Total Assets do not equal Total Liabilities and Equity.
        </VAlert>
      </div>

      <VCardText class="pa-0">
        <div class="report-section px-8 py-6">
          <!-- ASSETS -->
          <h3 class="text-h5 text-primary text-uppercase font-weight-bold mb-4 border-b pb-2">
            Assets
          </h3>

          <div
            v-for="(group, idx) in reportData.assets"
            :key="idx"
            class="mb-6"
          >
            <div class="text-subtitle-1 font-weight-bold mb-2 text-medium-emphasis">
              {{ group.name }}
            </div>
            <VTable
              class="text-no-wrap hide-default-border"
              density="compact"
            >
              <tbody>
                <tr
                  v-for="item in group.items"
                  :key="item.id"
                >
                  <td class="pl-4 py-2 w-75">
                    {{ item.name }}
                  </td>
                  <td class="text-right py-2 w-25">
                    ₱{{ item.balance.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </td>
                </tr>
                <tr class="font-weight-medium bg-var-theme-background">
                  <td class="pl-4 py-3">
                    Total {{ group.name }}
                  </td>
                  <td class="text-right py-3 border-t">
                    ₱{{ group.total.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </td>
                </tr>
              </tbody>
            </VTable>
          </div>

          <VRow class="mt-4 mb-8">
            <VCol
              cols="8"
              class="text-h6 font-weight-bold text-uppercase pl-4"
            >
              Total Assets
            </VCol>
            <VCol
              cols="4"
              class="text-right text-h6 font-weight-bold border-t border-b border-primary"
            >
              ₱{{ reportData.totalAssets.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
            </VCol>
          </VRow>

          <!-- LIABILITIES & EQUITY -->
          <h3 class="text-h5 text-warning text-uppercase font-weight-bold mt-10 mb-4 border-b pb-2">
            Liabilities & Equity
          </h3>

          <!-- Liabilities -->
          <div
            v-for="(group, idx) in reportData.liabilities"
            :key="`l-${idx}`"
            class="mb-6"
          >
            <div class="text-subtitle-1 font-weight-bold mb-2 text-medium-emphasis">
              {{ group.name }}
            </div>
            <VTable
              class="text-no-wrap hide-default-border"
              density="compact"
            >
              <tbody>
                <tr
                  v-for="item in group.items"
                  :key="item.id"
                >
                  <td class="pl-4 py-2 w-75">
                    {{ item.name }}
                  </td>
                  <td class="text-right py-2 w-25">
                    ₱{{ item.balance.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </td>
                </tr>
                <tr class="font-weight-medium bg-var-theme-background">
                  <td class="pl-4 py-3">
                    Total {{ group.name }}
                  </td>
                  <td class="text-right py-3 border-t">
                    ₱{{ group.total.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </td>
                </tr>
              </tbody>
            </VTable>
          </div>

          <VRow class="mb-8 pl-4 pr-1">
            <VCol
              cols="8"
              class="font-weight-bold"
            >
              Total Liabilities
            </VCol>
            <VCol
              cols="4"
              class="text-right font-weight-bold border-t"
            >
              ₱{{
                reportData.totalLiabilities.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
            </VCol>
          </VRow>

          <!-- Equity -->
          <div
            v-for="(group, idx) in reportData.equity"
            :key="`e-${idx}`"
            class="mb-6"
          >
            <div class="text-subtitle-1 font-weight-bold mb-2 text-medium-emphasis">
              {{ group.name }}
            </div>
            <VTable
              class="text-no-wrap hide-default-border"
              density="compact"
            >
              <tbody>
                <tr
                  v-for="item in group.items"
                  :key="item.id"
                >
                  <td class="pl-4 py-2 w-75">
                    {{ item.name }}
                  </td>
                  <td class="text-right py-2 w-25">
                    ₱{{ item.balance.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </td>
                </tr>
                <tr class="font-weight-medium bg-var-theme-background">
                  <td class="pl-4 py-3">
                    Total {{ group.name }}
                  </td>
                  <td class="text-right py-3 border-t">
                    ₱{{ group.total.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </td>
                </tr>
              </tbody>
            </VTable>
          </div>

          <VRow class="mb-8 pl-4 pr-1">
            <VCol
              cols="8"
              class="font-weight-bold"
            >
              Total Equity
            </VCol>
            <VCol
              cols="4"
              class="text-right font-weight-bold border-t"
            >
              ₱{{
                reportData.totalEquity.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
            </VCol>
          </VRow>

          <!-- Final Total -->
          <VRow class="mt-4">
            <VCol
              cols="8"
              class="text-h6 font-weight-bold text-uppercase pl-4"
            >
              Total Liabilities & Equity
            </VCol>
            <VCol
              cols="4"
              class="text-right text-h6 font-weight-bold border-t border-b border-warning"
            >
              ₱{{ reportData.totalLiabilitiesAndEquity.toLocaleString('en-PH', {
                minimumFractionDigits: 2,
              }) }}
            </VCol>
          </VRow>
        </div>
      </VCardText>
    </VCard>
  </div>
</template>

<style scoped>
.hide-default-border td {
    border-bottom: none !important;
}

.border-t {
    border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)) !important;
}

.report-section {
    max-width: 900px;
    margin: 0 auto;
}
</style>
