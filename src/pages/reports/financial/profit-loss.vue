<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    title: 'Profit & Loss',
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
const startDate = ref(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().substring(0, 10))
const endDate = ref(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().substring(0, 10))
const basis = ref('Accrual')

const incomeData = ref<AccountGroup[]>([])
const cogsData = ref<AccountGroup[]>([])
const expensesData = ref<AccountGroup[]>([])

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

const totalIncome = computed(() => incomeData.value.reduce((sum, g) => sum + computeGroupTotal(g), 0))
const totalCogs = computed(() => cogsData.value.reduce((sum, g) => sum + computeGroupTotal(g), 0))
const grossProfit = computed(() => totalIncome.value - totalCogs.value)
const totalExpenses = computed(() => expensesData.value.reduce((sum, g) => sum + computeGroupTotal(g), 0))
const netOperatingIncome = computed(() => grossProfit.value - totalExpenses.value)
const netIncome = computed(() => netOperatingIncome.value) // Assuming no other income/expenses in mock

const fetchReport = () => {
  loading.value = true

  // MOCK DATA - QBO Structure
  setTimeout(() => {
    incomeData.value = [
      {
        name: 'Income',
        accounts: [
          { code: '4000', name: 'Product Sales', balance: 85000.00 },
          { code: '4100', name: 'Service Revenue', balance: 35000.00 },
          { code: '4200', name: 'Consulting', balance: 15000.00 },
        ],
        subGroups: [
          {
            name: 'Discounts given',
            accounts: [
              { code: '4500', name: 'Early Payment Discount', balance: -2000.00 },
            ],
          },
        ],
      },
    ]

    cogsData.value = [
      {
        name: 'Cost of Goods Sold',
        accounts: [
          { code: '5000', name: 'Cost of Goods Sold', balance: 45000.00 },
          { code: '5100', name: 'Merchant Account Fees', balance: 1500.00 },
        ],
      },
    ]

    expensesData.value = [
      {
        name: 'Expenses',
        accounts: [
          { code: '6000', name: 'Rent or Lease', balance: 12000.00 },
          { code: '6100', name: 'Utilities', balance: 3500.00 },
          { code: '6200', name: 'Office Supplies', balance: 500.00 },
        ],
        subGroups: [
          {
            name: 'Payroll Expenses',
            accounts: [
              { code: '6500', name: 'Salaries & Wages', balance: 45000.00 },
              { code: '6550', name: 'Taxes', balance: 4000.00 },
            ],
          },
          {
            name: 'Advertising & Marketing',
            accounts: [
              { code: '6600', name: 'Software Subscriptions', balance: 1200.00 },
              { code: '6610', name: 'Marketing', balance: 8000.00 },
            ],
          },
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
          Profit and Loss
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Summary of your revenue, costs, and expenses during a specific period.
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
            md="3"
          >
            <AppDateTimePicker
              v-model="startDate"
              label="Start Date"
              variant="outlined"
              hide-details
            />
          </VCol>
          <VCol
            cols="12"
            md="3"
          >
            <AppDateTimePicker
              v-model="endDate"
              label="End Date"
              variant="outlined"
              hide-details
            />
          </VCol>
          <VCol
            cols="12"
            md="3"
          >
            <VSelect
              v-model="basis"
              :items="['Accrual', 'Cash']"
              label="Accounting Method"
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
          Profit and Loss
        </h3>
        <p class="text-medium-emphasis">
          {{ startDate }} - {{ endDate }}
        </p>
        <p class="text-caption text-medium-emphasis">
          {{ basis }} Basis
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
              <th class="text-left font-weight-bold" />
              <th class="text-right font-weight-bold text-uppercase">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            <!-- INCOME -->
            <tr class="bg-var-theme-background">
              <td
                colspan="2"
                class="font-weight-bold text-subtitle-1"
              >
                INCOME
              </td>
            </tr>
            <template
              v-for="group in incomeData"
              :key="group.name"
            >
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
                  Total Income
                </td>
                <td class="text-right font-weight-bold border-t">
                  {{ formatCurrency(computeGroupTotal(group)) }}
                </td>
              </tr>
            </template>

            <!-- COGS -->
            <tr><td colspan="2" /></tr>
            <tr class="bg-var-theme-background">
              <td
                colspan="2"
                class="font-weight-bold text-subtitle-1"
              >
                COST OF GOODS SOLD
              </td>
            </tr>
            <template
              v-for="group in cogsData"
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
              <tr class="bg-var-theme-surface">
                <td class="font-weight-bold pl-6">
                  Total Cost of Goods Sold
                </td>
                <td class="text-right font-weight-bold border-t">
                  {{ formatCurrency(computeGroupTotal(group)) }}
                </td>
              </tr>
            </template>

            <!-- GROSS PROFIT -->
            <tr class="bg-primary-lighten-4">
              <td class="text-h6 font-weight-bold pt-4 pb-4">
                GROSS PROFIT
              </td>
              <td class="text-right text-h6 font-weight-bold pt-4 pb-4 text-primary">
                {{ formatCurrency(grossProfit) }}
              </td>
            </tr>

            <!-- EXPENSES -->
            <tr><td colspan="2" /></tr>
            <tr class="bg-var-theme-background">
              <td
                colspan="2"
                class="font-weight-bold text-subtitle-1"
              >
                EXPENSES
              </td>
            </tr>
            <template
              v-for="group in expensesData"
              :key="group.name"
            >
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
                  Total Expenses
                </td>
                <td class="text-right font-weight-bold border-t">
                  {{ formatCurrency(computeGroupTotal(group)) }}
                </td>
              </tr>
            </template>

            <!-- NET OPERATING INCOME -->
            <tr class="bg-primary-lighten-4">
              <td class="text-h6 font-weight-bold pt-4 pb-4">
                NET OPERATING INCOME
              </td>
              <td class="text-right text-h6 font-weight-bold pt-4 pb-4 text-primary">
                {{ formatCurrency(netOperatingIncome) }}
              </td>
            </tr>

            <!-- NET INCOME -->
            <tr><td colspan="2" /></tr>
            <tr class="bg-success text-white">
              <td class="text-h5 font-weight-bold pt-4 pb-4 px-6">
                NET INCOME
              </td>
              <td class="text-right text-h5 font-weight-bold border-double-bottom pt-4 pb-4 px-6">
                {{ formatCurrency(netIncome) }}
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
    .print-area, .print-area * {
        visibility: visible;
    }
    .print-area {
        position: absolute;
        left: 0;
        top: 0;
    }
}
</style>
