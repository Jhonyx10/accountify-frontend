<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

definePage({
    meta: {
        layout: 'default',
        title: 'Edit Budget',
        navActiveLink: 'budgets',
    },
})

const router = useRouter()
const route = useRoute()
const budgetId = route.params.id

const isSubmitting = ref(false)
const loading = ref(true)

const form = ref({
    name: '',
    period: 'monthly' as 'monthly' | 'quarterly' | 'half-yearly' | 'yearly',
    from: '',
    to: null as string | null,
    // Store category budgets mapped by category id to an array of amounts for each period
    income_data: {} as Record<number, number[]>,
    expense_data: {} as Record<number, number[]>,
})

const periods = [
    { title: 'Monthly', value: 'monthly' },
    { title: 'Quarterly', value: 'quarterly' },
    { title: 'Half-Yearly', value: 'half-yearly' },
    { title: 'Yearly', value: 'yearly' },
]

// Mock Income Categories
const incomeCategories = [
    { title: 'Sales Revenue', value: 1 },
    { title: 'Service Revenue', value: 2 },
    { title: 'Interest Income', value: 3 },
]

// Mock Expense Categories
const expenseCategories = [
    { title: 'Rent Expense', value: 4 },
    { title: 'Utilities', value: 5 },
    { title: 'Payroll', value: 6 },
    { title: 'Marketing', value: 7 },
]

const selectedIncomeCategories = ref<number[]>([])
const selectedExpenseCategories = ref<number[]>([])

const rules = {
    required: (v: any) => !!v || 'Required',
}

onMounted(async () => {
    loading.value = true
    try {
        // Simulate API
        await new Promise(resolve => setTimeout(resolve, 800))

        form.value = {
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

        // Hydrate selected categories
        selectedIncomeCategories.value = Object.keys(form.value.income_data).map(Number)
        selectedExpenseCategories.value = Object.keys(form.value.expense_data).map(Number)
    } catch (e) {
        console.error(e)
    } finally {
        loading.value = false
    }
})

// Generate Period Headers based on selected period
const periodHeaders = computed(() => {
    switch (form.value.period) {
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

// Initialize arrays when categories or periods change
const initDataArray = (dataSrc: Record<number, number[]>, currentCategoryIds: number[]) => {
    const periodCount = periodHeaders.value.length

    // Remove unused categories
    Object.keys(dataSrc).forEach(key => {
        if (!currentCategoryIds.includes(Number(key))) {
            delete dataSrc[Number(key)]
        }
    })

    // Add new categories or resize existing arrays
    currentCategoryIds.forEach(id => {
        if (!dataSrc[id]) {
            dataSrc[id] = Array(periodCount).fill(0)
        } else if (dataSrc[id].length !== periodCount) {
            // If period changed, reset data for simplicity, or resize
            dataSrc[id] = Array(periodCount).fill(0)
        }
    })
}

// Watchers to trigger layout recalculation
watch(() => [form.value.period, selectedIncomeCategories.value], () => {
    // Only run if not freshly loading mock data to prevent overwrite
    if (!loading.value) {
        initDataArray(form.value.income_data, selectedIncomeCategories.value)
    }
}, { deep: true })

watch(() => [form.value.period, selectedExpenseCategories.value], () => {
    if (!loading.value) {
        initDataArray(form.value.expense_data, selectedExpenseCategories.value)
    }
}, { deep: true })


// Calculate Totals per Category
const getCategoryTotal = (dataSrc: Record<number, number[]>, catId: number) => {
    return (dataSrc[catId] || []).reduce((sum, val) => sum + (Number(val) || 0), 0)
}

// Calculate Grand Totals
const totalIncome = computed(() => {
    let sum = 0
    Object.values(form.value.income_data).forEach(arr => {
        sum += arr.reduce((s, v) => s + (Number(v) || 0), 0)
    })
    return sum
})

const totalExpense = computed(() => {
    let sum = 0
    Object.values(form.value.expense_data).forEach(arr => {
        sum += arr.reduce((s, v) => s + (Number(v) || 0), 0)
    })
    return sum
})

const totalProfit = computed(() => totalIncome.value - totalExpense.value)


const formRef = ref()

const submitForm = async () => {
    const { valid } = await formRef.value.validate()

    if (valid) {
        isSubmitting.value = true
        try {
            // Clean up empty data
            console.log('Update Budget:', form.value)
            // Simulate API
            await new Promise(resolve => setTimeout(resolve, 800))

            router.push(`/budgets/${budgetId}`)
        } catch (error) {
            console.error('Submission error', error)
        } finally {
            isSubmitting.value = false
        }
    }
}
</script>

<template>
    <div>
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Edit Budget
                </h2>
                <div class="d-flex align-center gap-2">
                    <RouterLink to="/budgets" class="text-primary text-decoration-none font-weight-medium">
                        Budgets
                    </RouterLink>
                    <span class="text-medium-emphasis">/</span>
                    <RouterLink :to="`/budgets/${budgetId}`"
                        class="text-primary text-decoration-none font-weight-medium">
                        {{ form.name || 'Budget' }}
                    </RouterLink>
                    <span class="text-medium-emphasis">/</span>
                    <span class="text-medium-emphasis">Edit</span>
                </div>
            </div>
            <div class="d-flex gap-3">
                <VBtn variant="tonal" color="secondary" :to="`/budgets/${budgetId}`">
                    Cancel
                </VBtn>
                <VBtn color="primary" @click="submitForm" :loading="isSubmitting" :disabled="loading">
                    Update Budget
                </VBtn>
            </div>
        </div>

        <VRow v-if="loading" justify="center" class="mt-10">
            <VProgressCircular indeterminate color="primary" />
        </VRow>

        <VForm v-else ref="formRef" @submit.prevent="submitForm">
            <!-- Profile Info -->
            <VCard class="mb-6">
                <VCardText class="pa-6">
                    <VRow>
                        <VCol cols="12" md="6">
                            <VTextField v-model="form.name" label="Budget Name"
                                placeholder="e.g. FY 2024 Operating Budget" :rules="[rules.required]" required />
                        </VCol>
                        <VCol cols="12" md="3">
                            <VSelect v-model="form.period" :items="periods" label="Budget Period"
                                :rules="[rules.required]" required />
                        </VCol>
                        <VCol cols="12" md="3">
                            <VTextField v-model="form.from" label="Year / From" placeholder="2024"
                                :rules="[rules.required]" required />
                        </VCol>
                    </VRow>
                </VCardText>
            </VCard>

            <!-- Income Budgeting -->
            <VCard class="mb-6">
                <VCardTitle class="px-6 pt-6 pb-2 border-b d-flex justify-space-between align-center">
                    <div class="text-h6 text-success d-flex align-center gap-2">
                        <VIcon icon="tabler-trending-up" />
                        Income Budget
                    </div>
                    <div style="width: 300px;">
                        <VSelect v-model="selectedIncomeCategories" :items="incomeCategories" label=""
                            placeholder="Add Income Categories" multiple chips closable-chips />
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
                                    class="text-uppercase text-caption font-weight-bold text-center"
                                    style="min-width: 120px;">
                                    {{ header }}
                                </th>
                                <th class="text-uppercase text-caption font-weight-bold text-right"
                                    style="min-width: 120px;">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="selectedIncomeCategories.length === 0">
                                <td :colspan="periodHeaders.length + 2" class="text-center pa-6 text-medium-emphasis">
                                    Select categories above to start budgeting income.
                                </td>
                            </tr>
                            <tr v-for="catId in selectedIncomeCategories" :key="catId">
                                <td class="font-weight-medium bg-var-theme-surface"
                                    style="position: sticky; left: 0; z-index: 10;">
                                    {{incomeCategories.find(c => c.value === catId)?.title}}
                                </td>
                                <!-- Dynamic Period Inputs -->
                                <td v-for="(_, index) in periodHeaders" :key="index" class="pa-2">
                                    <VTextField v-model.number="form.income_data[catId][index]" type="number"
                                        density="compact" hide-details prefix="₱" />
                                </td>
                                <td class="text-right font-weight-bold pa-4 text-success">
                                    ₱{{ getCategoryTotal(form.income_data, catId).toLocaleString('en-PH', {
                                    minimumFractionDigits: 2 }) }}
                                </td>
                            </tr>
                        </tbody>
                    </VTable>
                </VCardText>
                <!-- Income Summary -->
                <VCardText class="bg-var-theme-background border-t pa-4 d-flex justify-end pr-6">
                    <div class="text-subtitle-1 font-weight-bold">
                        Total Budgeted Income: <span class="text-success ml-2">₱{{ totalIncome.toLocaleString('en-PH', {
                            minimumFractionDigits: 2 }) }}</span>
                    </div>
                </VCardText>
            </VCard>

            <!-- Expense Budgeting -->
            <VCard class="mb-6">
                <VCardTitle class="px-6 pt-6 pb-2 border-b d-flex justify-space-between align-center">
                    <div class="text-h6 text-error d-flex align-center gap-2">
                        <VIcon icon="tabler-trending-down" />
                        Expense Budget
                    </div>
                    <div style="width: 300px;">
                        <VSelect v-model="selectedExpenseCategories" :items="expenseCategories" label=""
                            placeholder="Add Expense Categories" multiple chips closable-chips />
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
                                    class="text-uppercase text-caption font-weight-bold text-center"
                                    style="min-width: 120px;">
                                    {{ header }}
                                </th>
                                <th class="text-uppercase text-caption font-weight-bold text-right"
                                    style="min-width: 120px;">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="selectedExpenseCategories.length === 0">
                                <td :colspan="periodHeaders.length + 2" class="text-center pa-6 text-medium-emphasis">
                                    Select categories above to start budgeting expenses.
                                </td>
                            </tr>
                            <tr v-for="catId in selectedExpenseCategories" :key="catId">
                                <td class="font-weight-medium bg-var-theme-surface"
                                    style="position: sticky; left: 0; z-index: 10;">
                                    {{expenseCategories.find(c => c.value === catId)?.title}}
                                </td>
                                <!-- Dynamic Period Inputs -->
                                <td v-for="(_, index) in periodHeaders" :key="index" class="pa-2">
                                    <VTextField v-model.number="form.expense_data[catId][index]" type="number"
                                        density="compact" hide-details prefix="₱" />
                                </td>
                                <td class="text-right font-weight-bold pa-4 text-error">
                                    ₱{{ getCategoryTotal(form.expense_data, catId).toLocaleString('en-PH', {
                                    minimumFractionDigits: 2 }) }}
                                </td>
                            </tr>
                        </tbody>
                    </VTable>
                </VCardText>
                <!-- Expense Summary -->
                <VCardText class="bg-var-theme-background border-t pa-4 d-flex justify-end pr-6">
                    <div class="text-subtitle-1 font-weight-bold">
                        Total Budgeted Expense: <span class="text-error ml-2">₱{{ totalExpense.toLocaleString('en-PH', {
                            minimumFractionDigits: 2 }) }}</span>
                    </div>
                </VCardText>
            </VCard>

            <!-- Grand Totals -->
            <VCard class="bg-primary text-white mb-10 overflow-hidden">
                <VCardText class="pa-6">
                    <VRow class="text-center align-center">
                        <VCol cols="12" md="4" class="border-e border-white-50">
                            <div class="text-caption text-uppercase text-white-50 mb-1">Total Income</div>
                            <div class="text-h4 font-weight-bold">₱{{ totalIncome.toLocaleString('en-PH', {
                                minimumFractionDigits: 2 }) }}</div>
                        </VCol>
                        <VCol cols="12" md="4" class="border-e border-white-50">
                            <div class="text-caption text-uppercase text-white-50 mb-1">Total Expenses</div>
                            <div class="text-h4 font-weight-bold">₱{{ totalExpense.toLocaleString('en-PH', {
                                minimumFractionDigits: 2 }) }}</div>
                        </VCol>
                        <VCol cols="12" md="4">
                            <div class="text-caption text-uppercase text-white-50 mb-1">Projected Profit</div>
                            <div class="text-h3 font-weight-black">₱{{ totalProfit.toLocaleString('en-PH', {
                                minimumFractionDigits: 2 }) }}</div>
                        </VCol>
                    </VRow>
                </VCardText>
            </VCard>
        </VForm>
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
