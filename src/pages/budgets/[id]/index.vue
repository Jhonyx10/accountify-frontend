<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

definePage({
    meta: {
        layout: 'default',
        title: 'View Budget',
        navActiveLink: 'budgets',
    },
})

const router = useRouter()
const route = useRoute()
const budgetId = route.params.id

const loading = ref(true)

const budget = ref({
    name: '',
    period: 'monthly' as 'monthly' | 'quarterly' | 'half-yearly' | 'yearly',
    from: '',
    to: null as string | null,
    income_data: {} as Record<number, number[]>,
    expense_data: {} as Record<number, number[]>,
})

// Mock Categories
const incomeCategories = [
    { title: 'Sales Revenue', value: 1 },
    { title: 'Service Revenue', value: 2 },
    { title: 'Interest Income', value: 3 },
]

const expenseCategories = [
    { title: 'Rent Expense', value: 4 },
    { title: 'Utilities', value: 5 },
    { title: 'Payroll', value: 6 },
    { title: 'Marketing', value: 7 },
]

onMounted(async () => {
    loading.value = true
    try {
        // Simulate API
        await new Promise(resolve => setTimeout(resolve, 800))

        budget.value = {
            name: 'FY 2024 Operating Budget',
            period: 'quarterly',
            from: '2024-01',
            to: '2024-12',
            income_data: {
                1: [50000, 55000, 60000, 75000], // Sales Revenue
                2: [10000, 10000, 10000, 15000], // Service
            },
            expense_data: {
                4: [12000, 12000, 12000, 12000], // Rent
                6: [30000, 30000, 32000, 35000], // Payroll
                7: [5000, 8000, 4000, 15000], // Marketing
            }
        }
    } catch (e) {
        console.error(e)
    } finally {
        loading.value = false
    }
})

// Generate Period Headers based on selected period
const periodHeaders = computed(() => {
    switch (budget.value.period) {
        case 'monthly':
            return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        case 'quarterly':
            return ['Q1', 'Q2', 'Q3', 'Q4']
        case 'half-yearly':
            return ['H1 (Jan-Jun)', 'H2 (Jul-Dec)']
        case 'yearly':
            return ['Year Total']
        default:
            return ['Total']
    }
})

// Get Category Title
const getCategoryTitle = (categories: { title: string, value: number }[], catIdStr: string | number) => {
    return categories.find(c => c.value === Number(catIdStr))?.title || 'Unknown Category'
}

// Calculate Totals per Category
const getCategoryTotal = (dataSrc: Record<number, number[]>, catId: number) => {
    return (dataSrc[catId] || []).reduce((sum, val) => sum + (Number(val) || 0), 0)
}

// Calculate Period Totals (Columns)
const getPeriodTotal = (dataSrc: Record<number, number[]>, periodIndex: number) => {
    let sum = 0
    Object.values(dataSrc).forEach(arr => {
        sum += (Number(arr[periodIndex]) || 0)
    })
    return sum
}

// Calculate Grand Totals
const totalIncome = computed(() => {
    let sum = 0
    Object.values(budget.value.income_data).forEach(arr => {
        sum += arr.reduce((s, v) => s + (Number(v) || 0), 0)
    })
    return sum
})

const totalExpense = computed(() => {
    let sum = 0
    Object.values(budget.value.expense_data).forEach(arr => {
        sum += arr.reduce((s, v) => s + (Number(v) || 0), 0)
    })
    return sum
})

const totalProfit = computed(() => totalIncome.value - totalExpense.value)

</script>

<template>
    <div>
        <div class="d-flex align-end justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    {{ budget.name || 'View Budget' }}
                </h2>
                <div class="d-flex align-center gap-2">
                    <RouterLink to="/budgets" class="text-primary text-decoration-none font-weight-medium">
                        Budgets
                    </RouterLink>
                    <span class="text-medium-emphasis">/</span>
                    <span class="text-medium-emphasis">{{ budget.name }}</span>
                </div>
            </div>
            <div class="d-flex gap-3">
                <VBtn variant="tonal" color="secondary" prepend-icon="tabler-arrow-left" to="/budgets">
                    Back
                </VBtn>
                <VBtn color="warning" prepend-icon="tabler-edit" :to="`/budgets/${budgetId}/edit`">
                    Edit Budget
                </VBtn>
            </div>
        </div>

        <VRow v-if="loading" justify="center" class="mt-10">
            <VProgressCircular indeterminate color="primary" />
        </VRow>

        <template v-else>
            <!-- Profile Info -->
            <VCard class="mb-6">
                <VCardText class="pa-6">
                    <VRow>
                        <VCol cols="12" md="4">
                            <div class="text-caption text-medium-emphasis mb-1">Budget Name</div>
                            <div class="text-h6 font-weight-medium">{{ budget.name }}</div>
                        </VCol>
                        <VCol cols="12" md="4">
                            <div class="text-caption text-medium-emphasis mb-1">Period Type</div>
                            <div class="text-h6 font-weight-medium text-capitalize">{{ budget.period }}</div>
                        </VCol>
                        <VCol cols="12" md="4">
                            <div class="text-caption text-medium-emphasis mb-1">Timeframe</div>
                            <div class="text-h6 font-weight-medium">
                                {{ budget.from }} <span v-if="budget.to">to {{ budget.to }}</span>
                            </div>
                        </VCol>
                    </VRow>
                </VCardText>
            </VCard>

            <!-- Income Budgeting -->
            <VCard class="mb-6">
                <VCardTitle class="px-6 pt-6 pb-2 border-b">
                    <div class="text-h6 text-success d-flex align-center gap-2">
                        <VIcon icon="tabler-trending-up" />
                        Income Budget
                    </div>
                </VCardTitle>

                <VCardText class="pa-0 overflow-x-auto">
                    <VTable class="text-no-wrap budget-table">
                        <thead class="bg-var-theme-surface">
                            <tr>
                                <th class="text-uppercase text-caption font-weight-bold"
                                    style="min-width: 200px; position: sticky; left: 0; z-index: 10; background: inherit;">
                                    Category</th>
                                <th v-for="(header, i) in periodHeaders" :key="i"
                                    class="text-uppercase text-caption font-weight-bold text-right"
                                    style="min-width: 120px;">
                                    {{ header }}
                                </th>
                                <th class="text-uppercase text-caption font-weight-bold text-right text-success"
                                    style="min-width: 120px;">Category Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="Object.keys(budget.income_data).length === 0">
                                <td :colspan="periodHeaders.length + 2" class="text-center pa-6 text-medium-emphasis">
                                    No income budgeted.
                                </td>
                            </tr>
                            <tr v-for="catIdStr in Object.keys(budget.income_data)" :key="catIdStr">
                                <td class="font-weight-medium bg-var-theme-surface"
                                    style="position: sticky; left: 0; z-index: 10;">
                                    {{ getCategoryTitle(incomeCategories, catIdStr) }}
                                </td>
                                <!-- Dynamic Period Allocations -->
                                <td v-for="(_, index) in periodHeaders" :key="index" class="text-right pa-4">
                                    ₱{{ (Number(budget.income_data[Number(catIdStr)][index]) ||
                                        0).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                                </td>
                                <td class="text-right font-weight-bold pa-4 text-success">
                                    ₱{{ getCategoryTotal(budget.income_data, Number(catIdStr)).toLocaleString('en-PH', {
                                        minimumFractionDigits: 2
                                    }) }}
                                </td>
                            </tr>
                        </tbody>
                        <tfoot class="bg-var-theme-surface border-t">
                            <tr>
                                <td class="font-weight-bold text-uppercase"
                                    style="position: sticky; left: 0; z-index: 10; background: inherit;">Period Totals
                                </td>
                                <td v-for="(_, index) in periodHeaders" :key="index"
                                    class="text-right font-weight-bold pa-4">
                                    ₱{{ getPeriodTotal(budget.income_data, index).toLocaleString('en-PH', {
                                        minimumFractionDigits: 2
                                    }) }}
                                </td>
                                <td class="text-right font-weight-bold pa-4 text-success text-h6">
                                    ₱{{ totalIncome.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                                </td>
                            </tr>
                        </tfoot>
                    </VTable>
                </VCardText>
            </VCard>

            <!-- Expense Budgeting -->
            <VCard class="mb-6">
                <VCardTitle class="px-6 pt-6 pb-2 border-b">
                    <div class="text-h6 text-error d-flex align-center gap-2">
                        <VIcon icon="tabler-trending-down" />
                        Expense Budget
                    </div>
                </VCardTitle>

                <VCardText class="pa-0 overflow-x-auto">
                    <VTable class="text-no-wrap budget-table">
                        <thead class="bg-var-theme-surface">
                            <tr>
                                <th class="text-uppercase text-caption font-weight-bold"
                                    style="min-width: 200px; position: sticky; left: 0; z-index: 10; background: inherit;">
                                    Category</th>
                                <th v-for="(header, i) in periodHeaders" :key="i"
                                    class="text-uppercase text-caption font-weight-bold text-right"
                                    style="min-width: 120px;">
                                    {{ header }}
                                </th>
                                <th class="text-uppercase text-caption font-weight-bold text-right text-error"
                                    style="min-width: 120px;">Category Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="Object.keys(budget.expense_data).length === 0">
                                <td :colspan="periodHeaders.length + 2" class="text-center pa-6 text-medium-emphasis">
                                    No expenses budgeted.
                                </td>
                            </tr>
                            <tr v-for="catIdStr in Object.keys(budget.expense_data)" :key="catIdStr">
                                <td class="font-weight-medium bg-var-theme-surface"
                                    style="position: sticky; left: 0; z-index: 10;">
                                    {{ getCategoryTitle(expenseCategories, catIdStr) }}
                                </td>
                                <!-- Dynamic Period Allocations -->
                                <td v-for="(_, index) in periodHeaders" :key="index" class="text-right pa-4">
                                    ₱{{ (Number(budget.expense_data[Number(catIdStr)][index]) ||
                                        0).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                                </td>
                                <td class="text-right font-weight-bold pa-4 text-error">
                                    ₱{{ getCategoryTotal(budget.expense_data, Number(catIdStr)).toLocaleString('en-PH',
                                        { minimumFractionDigits: 2 }) }}
                                </td>
                            </tr>
                        </tbody>
                        <tfoot class="bg-var-theme-surface border-t">
                            <tr>
                                <td class="font-weight-bold text-uppercase"
                                    style="position: sticky; left: 0; z-index: 10; background: inherit;">Period Totals
                                </td>
                                <td v-for="(_, index) in periodHeaders" :key="index"
                                    class="text-right font-weight-bold pa-4">
                                    ₱{{ getPeriodTotal(budget.expense_data, index).toLocaleString('en-PH', {
                                        minimumFractionDigits: 2
                                    }) }}
                                </td>
                                <td class="text-right font-weight-bold pa-4 text-error text-h6">
                                    ₱{{ totalExpense.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                                </td>
                            </tr>
                        </tfoot>
                    </VTable>
                </VCardText>
            </VCard>

            <!-- Grand Totals -->
            <VCard class="bg-primary text-white mb-10 overflow-hidden">
                <VCardText class="pa-6">
                    <VRow class="text-center align-center">
                        <VCol cols="12" md="4" class="border-e border-white-50">
                            <div class="text-caption text-uppercase text-white-50 mb-1">Total Budgeted Income</div>
                            <div class="text-h4 font-weight-bold text-success">₱{{ totalIncome.toLocaleString('en-PH', {
                                minimumFractionDigits: 2
                            }) }}</div>
                        </VCol>
                        <VCol cols="12" md="4" class="border-e border-white-50">
                            <div class="text-caption text-uppercase text-white-50 mb-1">Total Budgeted Expenses</div>
                            <div class="text-h4 font-weight-bold text-error">₱{{ totalExpense.toLocaleString('en-PH', {
                                minimumFractionDigits: 2
                            }) }}</div>
                        </VCol>
                        <VCol cols="12" md="4">
                            <div class="text-caption text-uppercase text-white-50 mb-1">Projected Net Profit/Loss</div>
                            <div class="text-h3 font-weight-black">₱{{ totalProfit.toLocaleString('en-PH', {
                                minimumFractionDigits: 2
                            }) }}</div>
                        </VCol>
                    </VRow>
                </VCardText>
            </VCard>
        </template>
    </div>
</template>

<style scoped>
.budget-table th,
.budget-table td {
    border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.border-white-50 {
    border-color: rgba(255, 255, 255, 0.2) !important;
}
</style>
