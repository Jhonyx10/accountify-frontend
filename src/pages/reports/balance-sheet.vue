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

interface ParentGroup {
  name: string
  total: number
  items: AccountBalance[]
}

interface ReportGroup {
  name: string
  total: number
  groups: ParentGroup[]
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
      query: { as_of_date: asOfDate.value },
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
      if (response.data.as_of_date)
        asOfDate.value = response.data.as_of_date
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

// Collapsible group state
// Collapsible state for L1 (Subtypes) and L2 (Parent Groups)
const expandedL1 = ref<Set<string>>(new Set())
const expandedL2 = ref<Set<string>>(new Set())

const toggleL1 = (key: string) => {
  if (expandedL1.value.has(key))
    expandedL1.value.delete(key)
  else
    expandedL1.value.add(key)

  expandedL1.value = new Set(expandedL1.value)
}

const toggleL2 = (key: string) => {
  if (expandedL2.value.has(key))
    expandedL2.value.delete(key)
  else
    expandedL2.value.add(key)

  expandedL2.value = new Set(expandedL2.value)
}

const isExpandedL1 = (key: string) => expandedL1.value.has(key)
const isExpandedL2 = (key: string) => expandedL2.value.has(key)

const fmt = (val: number) => val.toLocaleString('en-PH', { minimumFractionDigits: 2 })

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
    link.setAttribute('download', `balance-sheet-${asOfDate.value}.pdf`)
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
          <h3 class="section-heading text-uppercase font-weight-bold mb-4">
            Assets
          </h3>

          <div
            v-for="(subtype, sIdx) in reportData.assets"
            :key="`as-${sIdx}`"
            class="group-block mb-1"
          >
            <!-- L1: Subtype Header -->
            <div
              class="l1-header d-flex align-center cursor-pointer py-3 px-2"
              @click="toggleL1(`as-${sIdx}`)"
            >
              <VIcon
                size="18"
                class="me-2 chevron-icon"
                :class="{ 'chevron-expanded': isExpandedL1(`as-${sIdx}`) }"
              >
                tabler-chevron-right
              </VIcon>
              <span class="font-weight-bold flex-grow-1">{{ subtype.name }}</span>
              <span class="font-weight-bold text-right">₱{{ fmt(subtype.total) }}</span>
            </div>

            <!-- L1 Content (Expanded) -->
            <div
              v-if="isExpandedL1(`as-${sIdx}`)"
              class="l1-content"
            >
              <!-- L2: Parent Groups -->
              <div
                v-for="(pg, pIdx) in subtype.groups"
                :key="`apg-${sIdx}-${pIdx}`"
                class="l2-block mb-1 ms-4"
              >
                <div
                  class="l2-header d-flex align-center cursor-pointer py-2 px-2"
                  @click="toggleL2(`apg-${sIdx}-${pIdx}`)"
                >
                  <VIcon
                    size="16"
                    class="me-2 chevron-icon"
                    :class="{ 'chevron-expanded': isExpandedL2(`apg-${sIdx}-${pIdx}`) }"
                  >
                    tabler-chevron-right
                  </VIcon>
                  <span class="font-weight-medium flex-grow-1">{{ pg.name }}</span>
                  <span class="text-right">₱{{ fmt(pg.total) }}</span>
                </div>

                <!-- L3: Accounts -->
                <div
                  v-if="isExpandedL2(`apg-${sIdx}-${pIdx}`)"
                  class="l3-content ms-6"
                >
                  <div
                    v-for="item in pg.items"
                    :key="item.id"
                    class="item-row d-flex align-center py-2 px-2"
                  >
                    <span class="item-name text-body-2">{{ item.name }}</span>
                    <span class="text-right flex-grow-1 text-body-2">₱{{ fmt(item.balance) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Total Assets -->
          <div class="main-total-row d-flex align-center py-4 px-2 mt-4 mb-8">
            <span class="text-h6 font-weight-bold text-uppercase">Total Assets</span>
            <span class="text-h6 font-weight-bold text-right flex-grow-1 main-total-value">
              ₱{{ fmt(reportData.totalAssets) }}
            </span>
          </div>

          <!-- LIABILITIES & EQUITY -->
          <h3 class="section-heading text-warning text-uppercase font-weight-bold mt-10 mb-4">
            Liabilities & Equity
          </h3>

          <!-- Liabilities -->
          <div
            v-for="(subtype, sIdx) in reportData.liabilities"
            :key="`ls-${sIdx}`"
            class="group-block mb-1"
          >
            <div
              class="l1-header d-flex align-center cursor-pointer py-3 px-2"
              @click="toggleL1(`ls-${sIdx}`)"
            >
              <VIcon
                size="18"
                class="me-2 chevron-icon"
                :class="{ 'chevron-expanded': isExpandedL1(`ls-${sIdx}`) }"
              >
                tabler-chevron-right
              </VIcon>
              <span class="font-weight-bold flex-grow-1">{{ subtype.name }}</span>
              <span class="font-weight-bold text-right">₱{{ fmt(subtype.total) }}</span>
            </div>

            <div
              v-if="isExpandedL1(`ls-${sIdx}`)"
              class="l1-content"
            >
              <div
                v-for="(pg, pIdx) in subtype.groups"
                :key="`lpg-${sIdx}-${pIdx}`"
                class="l2-block mb-1 ms-4"
              >
                <div
                  class="l2-header d-flex align-center cursor-pointer py-2 px-2"
                  @click="toggleL2(`lpg-${sIdx}-${pIdx}`)"
                >
                  <VIcon
                    size="16"
                    class="me-2 chevron-icon"
                    :class="{ 'chevron-expanded': isExpandedL2(`lpg-${sIdx}-${pIdx}`) }"
                  >
                    tabler-chevron-right
                  </VIcon>
                  <span class="font-weight-medium flex-grow-1">{{ pg.name }}</span>
                  <span class="text-right">₱{{ fmt(pg.total) }}</span>
                </div>

                <div
                  v-if="isExpandedL2(`lpg-${sIdx}-${pIdx}`)"
                  class="l3-content ms-6"
                >
                  <div
                    v-for="item in pg.items"
                    :key="item.id"
                    class="item-row d-flex align-center py-2 px-2"
                  >
                    <span class="item-name text-body-2">{{ item.name }}</span>
                    <span class="text-right flex-grow-1 text-body-2">₱{{ fmt(item.balance) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Total Liabilities -->
          <div class="sub-total-row d-flex align-center py-3 px-2 mb-6 mt-2">
            <span class="font-weight-bold">Total Liabilities</span>
            <span class="font-weight-bold text-right flex-grow-1">
              ₱{{ fmt(reportData.totalLiabilities) }}
            </span>
          </div>

          <!-- Equity -->
          <div
            v-for="(subtype, sIdx) in reportData.equity"
            :key="`es-${sIdx}`"
            class="group-block mb-1"
          >
            <div
              class="l1-header d-flex align-center cursor-pointer py-3 px-2"
              @click="toggleL1(`es-${sIdx}`)"
            >
              <VIcon
                size="18"
                class="me-2 chevron-icon"
                :class="{ 'chevron-expanded': isExpandedL1(`es-${sIdx}`) }"
              >
                tabler-chevron-right
              </VIcon>
              <span class="font-weight-bold flex-grow-1">{{ subtype.name }}</span>
              <span class="font-weight-bold text-right">₱{{ fmt(subtype.total) }}</span>
            </div>

            <div
              v-if="isExpandedL1(`es-${sIdx}`)"
              class="l1-content"
            >
              <div
                v-for="(pg, pIdx) in subtype.groups"
                :key="`epg-${sIdx}-${pIdx}`"
                class="l2-block mb-1 ms-4"
              >
                <div
                  class="l2-header d-flex align-center cursor-pointer py-2 px-2"
                  @click="toggleL2(`epg-${sIdx}-${pIdx}`)"
                >
                  <VIcon
                    size="16"
                    class="me-2 chevron-icon"
                    :class="{ 'chevron-expanded': isExpandedL2(`epg-${sIdx}-${pIdx}`) }"
                  >
                    tabler-chevron-right
                  </VIcon>
                  <span class="font-weight-medium flex-grow-1">{{ pg.name }}</span>
                  <span class="text-right">₱{{ fmt(pg.total) }}</span>
                </div>

                <div
                  v-if="isExpandedL2(`epg-${sIdx}-${pIdx}`)"
                  class="l3-content ms-6"
                >
                  <div
                    v-for="item in pg.items"
                    :key="item.id"
                    class="item-row d-flex align-center py-2 px-2"
                  >
                    <span class="item-name text-body-2">{{ item.name }}</span>
                    <span class="text-right flex-grow-1 text-body-2">₱{{ fmt(item.balance) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Total Equity -->
          <div class="sub-total-row d-flex align-center py-3 px-2 mb-6 mt-2">
            <span class="font-weight-bold">Total Equity</span>
            <span class="font-weight-bold text-right flex-grow-1">
              ₱{{ fmt(reportData.totalEquity) }}
            </span>
          </div>

          <!-- Final Total -->
          <div class="main-total-row d-flex align-center py-4 px-2 mt-4">
            <span class="text-h6 font-weight-bold text-uppercase">Total Liabilities & Equity</span>
            <span class="text-h6 font-weight-bold text-right flex-grow-1 main-total-value">
              ₱{{ fmt(reportData.totalLiabilitiesAndEquity) }}
            </span>
          </div>
        </div>
      </VCardText>
    </VCard>
  </div>
</template>

<style scoped>
.report-section {
    max-width: 900px;
    margin: 0 auto;
}

.section-heading {
    font-size: 1.15rem;
    letter-spacing: 0.5px;
    border-bottom: 2px solid rgba(var(--v-border-color), var(--v-border-opacity));
    padding-bottom: 8px;
}

.group-block {
    border-radius: 6px;
}

.group-header {
    border-radius: 6px;
    transition: background-color 0.15s ease;
}

.group-header:hover {
    background-color: rgba(var(--v-theme-on-surface), 0.04);
}

.chevron-icon {
    transition: transform 0.2s ease;
}

.chevron-expanded {
    transform: rotate(90deg);
}

.group-items {
    padding-left: 26px;
}

.item-row {
    border-bottom: 1px solid rgba(var(--v-border-color), 0.06);
}

.item-name {
    padding-left: 16px;
    color: rgba(var(--v-theme-on-surface), 0.78);
}

.group-total-row {
    background-color: rgba(var(--v-theme-on-surface), 0.03);
    border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
    border-radius: 0 0 6px 6px;
}

.sub-total-row {
    border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.main-total-row {
    border-top: 2px solid rgba(var(--v-border-color), var(--v-border-opacity));
    border-bottom: 3px double currentColor;
}

.main-total-value {
    /* No borders needed here anymore */
}
</style>
