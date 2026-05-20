<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    title: 'Balance Sheet',
  },
})

interface Account {
  code: string
  name: string
  balance: number
}

interface AccountGroup {
  name: string
  accounts: Account[]
  subGroups?: AccountGroup[]
}

const loading = ref(true)
const asOfDate = ref(new Date().toISOString().substring(0, 10))

const assetsData = ref<AccountGroup[]>([])
const liabilitiesData = ref<AccountGroup[]>([])
const equityData = ref<AccountGroup[]>([])

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showMessage = (message: string) => {
  messageContent.value = message
  isMessageDialogVisible.value = true
}

// Helper function to recursively compute group totals
const computeGroupTotal = (group: AccountGroup): number => {
  let total = group.accounts.reduce((sum, acc) => sum + acc.balance, 0)
  if (group.subGroups)
    total += group.subGroups.reduce((sum, sub) => sum + computeGroupTotal(sub), 0)

  return total
}

const totalAssets = computed(() => assetsData.value.reduce((sum, g) => sum + computeGroupTotal(g), 0))
const totalLiabilities = computed(() => liabilitiesData.value.reduce((sum, g) => sum + computeGroupTotal(g), 0))
const totalEquity = computed(() => equityData.value.reduce((sum, g) => sum + computeGroupTotal(g), 0))
const totalLiabilitiesAndEquity = computed(() => totalLiabilities.value + totalEquity.value)

const fetchReport = () => {
  loading.value = true

  // MOCK DATA - QBO Structure
  setTimeout(() => {
    assetsData.value = [
      {
        name: 'Current Assets',
        accounts: [],
        subGroups: [
          {
            name: 'Bank Accounts',
            accounts: [
              { code: '1001', name: 'BDO Check', balance: 125000.50 },
              { code: '1002', name: 'BPI Savings', balance: 50000.00 },
            ],
          },
          {
            name: 'Accounts Receivable',
            accounts: [
              { code: '1200', name: 'Accounts Receivable (A/R)', balance: 75000.00 },
            ],
          },
          {
            name: 'Other Current Assets',
            accounts: [
              { code: '1300', name: 'Inventory Asset', balance: 120000.00 },
              { code: '1400', name: 'Prepaid Expenses', balance: 10000.00 },
            ],
          },
        ],
      },
      {
        name: 'Fixed Assets',
        accounts: [
          { code: '1500', name: 'Vehicles', balance: 500000.00 },
          { code: '1501', name: 'Accumulated Depreciation - Vehicles', balance: -150000.00 },
        ],
      },
    ]

    liabilitiesData.value = [
      {
        name: 'Current Liabilities',
        accounts: [],
        subGroups: [
          {
            name: 'Accounts Payable',
            accounts: [
              { code: '2000', name: 'Accounts Payable (A/P)', balance: 45000.00 },
            ],
          },
          {
            name: 'Credit Cards',
            accounts: [
              { code: '2100', name: 'Metrobank Credit Card', balance: 15500.25 },
            ],
          },
          {
            name: 'Other Current Liabilities',
            accounts: [
              { code: '2200', name: 'VAT Payable', balance: 8500.00 },
              { code: '2300', name: 'Withholding Tax Payable', balance: 1200.00 },
            ],
          },
        ],
      },
      {
        name: 'Long-Term Liabilities',
        accounts: [
          { code: '2500', name: 'Bank Loan - BDO', balance: 250000.00 },
        ],
      },
    ]

    equityData.value = [
      {
        name: 'Equity',
        accounts: [
          { code: '3000', name: 'Owner\'s Equity', balance: 350000.25 },
          { code: '3100', name: 'Opening Balance Equity', balance: 0.00 },
          { code: '3200', name: 'Retained Earnings', balance: 60300.00 },
        ],
      },
    ]

    loading.value = false
  }, 600)
}

onMounted(() => {
  fetchReport()
})

const printReport = () => {
  window.print()
}

const exportExcel = () => {
  showMessage('Exporting to Excel (Mock)')
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value)
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-print-none d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Balance Sheet
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          A snapshot of your company's financial position at a specific point in time.
        </p>
      </div>
      <div>
        <VBtn
          color="secondary"
          prepend-icon="tabler-download"
          variant="tonal"
          class="mr-2"
          @click="exportExcel"
        >
          Export
        </VBtn>
        <VBtn
          color="primary"
          prepend-icon="tabler-printer"
          variant="tonal"
          @click="printReport"
        >
          Print
        </VBtn>
      </div>
    </div>

    <!-- Filters -->
    <VCard class="mb-6 d-print-none">
      <VCardText>
        <VRow align="center">
          <VCol
            cols="12"
            md="4"
          >
            <AppDateTimePicker
              v-model="asOfDate"
              label="As of Date"
              variant="outlined"
              hide-details
            />
          </VCol>
          <VCol
            cols="12"
            md="2"
          >
            <VBtn
              color="primary"
              block
              height="40"
              @click="fetchReport"
            >
              Apply
            </VBtn>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <VProgressLinear
      v-if="loading"
      indeterminate
      color="primary"
      class="mb-4 d-print-none"
      rounded
    />

    <div
      v-if="!loading"
      class="print-area pb-12"
    >
      <div class="text-center mb-6">
        <h2 class="text-h5 font-weight-bold">
          Accountify Solutions
        </h2>
        <h3 class="text-h6">
          Balance Sheet
        </h3>
        <p class="text-medium-emphasis">
          As of {{ asOfDate }}
        </p>
      </div>

      <VCard
        flat
        class="border"
      >
        <VTable
          density="comfortable"
          class="text-no-wrap qbo-table"
        >
          <thead>
            <tr>
              <th class="text-left font-weight-bold text-uppercase">
                Account
              </th>
              <th class="text-right font-weight-bold text-uppercase">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            <!-- ASSETS -->
            <tr class="bg-var-theme-background">
              <td
                colspan="2"
                class="font-weight-bold text-subtitle-1"
              >
                ASSETS
              </td>
            </tr>
            <template
              v-for="group in assetsData"
              :key="group.name"
            >
              <tr>
                <td
                  colspan="2"
                  class="font-weight-medium pl-6"
                >
                  {{ group.name }}
                </td>
              </tr>
              <template v-if="group.subGroups">
                <template
                  v-for="subGroup in group.subGroups"
                  :key="subGroup.name"
                >
                  <tr>
                    <td
                      colspan="2"
                      class="font-weight-medium pl-10"
                    >
                      {{ subGroup.name }}
                    </td>
                  </tr>
                  <tr
                    v-for="acc in subGroup.accounts"
                    :key="acc.code"
                  >
                    <td class="pl-14">
                      {{ acc.name }}
                    </td>
                    <td class="text-right">
                      {{ formatCurrency(acc.balance) }}
                    </td>
                  </tr>
                  <tr>
                    <td class="font-weight-medium pl-10">
                      Total {{ subGroup.name }}
                    </td>
                    <td class="text-right font-weight-bold border-t">
                      {{ formatCurrency(computeGroupTotal(subGroup)) }}
                    </td>
                  </tr>
                </template>
              </template>
              <template v-if="group.accounts.length">
                <tr
                  v-for="acc in group.accounts"
                  :key="acc.code"
                >
                  <td class="pl-10">
                    {{ acc.name }}
                  </td>
                  <td class="text-right">
                    {{ formatCurrency(acc.balance) }}
                  </td>
                </tr>
              </template>
              <tr class="bg-var-theme-surface">
                <td class="font-weight-bold pl-6">
                  Total {{ group.name }}
                </td>
                <td class="text-right font-weight-bold border-t">
                  {{ formatCurrency(computeGroupTotal(group)) }}
                </td>
              </tr>
            </template>
            <tr class="bg-primary-lighten-4">
              <td class="text-h6 font-weight-bold pt-4 pb-4">
                TOTAL ASSETS
              </td>
              <td class="text-right text-h6 font-weight-bold border-double-bottom pt-4 pb-4 text-primary">
                {{ formatCurrency(totalAssets) }}
              </td>
            </tr>

            <!-- LIABILITIES AND EQUITY -->
            <tr>
              <td colspan="2" />
            </tr>
            <tr class="bg-var-theme-background">
              <td
                colspan="2"
                class="font-weight-bold text-subtitle-1"
              >
                LIABILITIES AND EQUITY
              </td>
            </tr>

            <!-- Liabilities -->
            <tr>
              <td
                colspan="2"
                class="font-weight-bold pl-6"
              >
                Liabilities
              </td>
            </tr>
            <template
              v-for="group in liabilitiesData"
              :key="group.name"
            >
              <tr>
                <td
                  colspan="2"
                  class="font-weight-medium pl-10"
                >
                  {{ group.name }}
                </td>
              </tr>
              <template v-if="group.subGroups">
                <template
                  v-for="subGroup in group.subGroups"
                  :key="subGroup.name"
                >
                  <tr>
                    <td
                      colspan="2"
                      class="font-weight-medium pl-14"
                    >
                      {{ subGroup.name }}
                    </td>
                  </tr>
                  <tr
                    v-for="acc in subGroup.accounts"
                    :key="acc.code"
                  >
                    <td class="pl-16">
                      {{ acc.name }}
                    </td>
                    <td class="text-right">
                      {{ formatCurrency(acc.balance) }}
                    </td>
                  </tr>
                  <tr>
                    <td class="font-weight-medium pl-14">
                      Total {{ subGroup.name }}
                    </td>
                    <td class="text-right font-weight-bold border-t">
                      {{ formatCurrency(computeGroupTotal(subGroup)) }}
                    </td>
                  </tr>
                </template>
              </template>
              <template v-if="group.accounts.length">
                <tr
                  v-for="acc in group.accounts"
                  :key="acc.code"
                >
                  <td class="pl-14">
                    {{ acc.name }}
                  </td>
                  <td class="text-right">
                    {{ formatCurrency(acc.balance) }}
                  </td>
                </tr>
              </template>
              <tr class="bg-var-theme-surface">
                <td class="font-weight-bold pl-10">
                  Total {{ group.name }}
                </td>
                <td class="text-right font-weight-bold border-t">
                  {{ formatCurrency(computeGroupTotal(group)) }}
                </td>
              </tr>
            </template>
            <tr>
              <td class="font-weight-bold pl-6">
                Total Liabilities
              </td>
              <td class="text-right font-weight-bold border-t">
                {{ formatCurrency(totalLiabilities) }}
              </td>
            </tr>

            <!-- Equity -->
            <tr>
              <td
                colspan="2"
                class="font-weight-bold pl-6 mt-4"
              >
                Equity
              </td>
            </tr>
            <template
              v-for="group in equityData"
              :key="group.name"
            >
              <tr
                v-for="acc in group.accounts"
                :key="acc.code"
              >
                <td class="pl-10">
                  {{ acc.name }}
                </td>
                <td class="text-right">
                  {{ formatCurrency(acc.balance) }}
                </td>
              </tr>
            </template>
            <tr>
              <td class="font-weight-bold pl-6">
                Total Equity
              </td>
              <td class="text-right font-weight-bold border-t">
                {{ formatCurrency(totalEquity) }}
              </td>
            </tr>

            <!-- Total Liabilities and Equity -->
            <tr class="bg-primary-lighten-4">
              <td class="text-h6 font-weight-bold pt-4 pb-4">
                TOTAL LIABILITIES AND EQUITY
              </td>
              <td class="text-right text-h6 font-weight-bold border-double-bottom pt-4 pb-4 text-primary">
                {{ formatCurrency(totalLiabilitiesAndEquity) }}
              </td>
            </tr>
          </tbody>
        </VTable>
      </VCard>
    </div>

    <MessageDialog
      v-model:is-dialog-visible="isMessageDialogVisible"
      :message="messageContent"
    />
  </div>
</template>

<style scoped>
.qbo-table {
  border-collapse: collapse;
}

.border-t {
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.border-double-bottom {
  border-bottom: 3px double rgba(var(--v-border-color), var(--v-border-opacity));
}

/* Print CSS */
@media print {
  .d-print-none {
    display: none !important;
  }

  .print-area {
    padding: 0 !important;
    margin: 0 !important;
    width: 100%;
  }

  body * {
    visibility: hidden;
  }

  .print-area,
  .print-area * {
    visibility: visible;
  }

  .print-area {
    position: absolute;
    left: 0;
    top: 0;
  }
}
</style>
