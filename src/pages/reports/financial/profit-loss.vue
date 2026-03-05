<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'

definePage({
    meta: {
        title: 'Income VS Expense',
    },
})

interface CategoryAmount {
    category: string
    amount: number
}

const loading = ref(true)
const startDate = ref('')
const endDate = ref('')

const incomeCategories = ref<CategoryAmount[]>([])
const expenseCategories = ref<CategoryAmount[]>([])

const totalIncome = computed(() => incomeCategories.value.reduce((sum, item) => sum + item.amount, 0))
const totalExpense = computed(() => expenseCategories.value.reduce((sum, item) => sum + item.amount, 0))
const netProfit = computed(() => totalIncome.value - totalExpense.value)

const fetchReport = () => {
    loading.value = true

    // MOCK DATA
    setTimeout(() => {
        incomeCategories.value = [
            { category: 'Product Sales', amount: 85000.00 },
            { category: 'Service Revenue', amount: 35000.00 },
            { category: 'Consulting', amount: 15000.00 },
        ]

        expenseCategories.value = [
            { category: 'Rent', amount: 12000.00 },
            { category: 'Salaries', amount: 45000.00 },
            { category: 'Utilities', amount: 3500.00 },
            { category: 'Software Subscriptions', amount: 1200.00 },
            { category: 'Marketing', amount: 8000.00 },
            { category: 'Office Supplies', amount: 500.00 },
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
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Profit & Loss Statement
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Income VS Expense over a specific period.
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-printer" @click="printReport" variant="tonal">
                Print
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="3">
                        <VTextField v-model="startDate" type="date" label="Start Date" variant="outlined"
                            hide-details />
                    </VCol>
                    <VCol cols="12" md="3">
                        <VTextField v-model="endDate" type="date" label="End Date" variant="outlined" hide-details />
                    </VCol>
                    <VCol cols="12" md="2">
                        <VBtn color="primary" block @click="fetchReport" class="mt-1" height="40">
                            Apply
                        </VBtn>
                    </VCol>
                </VRow>
            </VCardText>
        </VCard>

        <VProgressLinear v-if="loading" indeterminate color="primary" class="mb-4" rounded />

        <!-- Summary Cards -->
        <VRow class="mb-6" v-if="!loading">
            <VCol cols="12" md="4">
                <VCard class="bg-success text-white">
                    <VCardText class="pa-6 d-flex justify-space-between align-center">
                        <div>
                            <div class="text-subtitle-1 mb-1">Total Income</div>
                            <div class="text-h4 font-weight-bold">${{ totalIncome.toFixed(2) }}</div>
                        </div>
                        <VIcon icon="tabler-trending-up" size="48" class="opacity-50" />
                    </VCardText>
                </VCard>
            </VCol>
            <VCol cols="12" md="4">
                <VCard class="bg-error text-white">
                    <VCardText class="pa-6 d-flex justify-space-between align-center">
                        <div>
                            <div class="text-subtitle-1 mb-1">Total Expense</div>
                            <div class="text-h4 font-weight-bold">${{ totalExpense.toFixed(2) }}</div>
                        </div>
                        <VIcon icon="tabler-trending-down" size="48" class="opacity-50" />
                    </VCardText>
                </VCard>
            </VCol>
            <VCol cols="12" md="4">
                <VCard :class="netProfit >= 0 ? 'bg-primary-lighten-1 text-white' : 'bg-warning text-white'">
                    <VCardText class="pa-6 d-flex justify-space-between align-center">
                        <div>
                            <div class="text-subtitle-1 mb-1">Net Profit</div>
                            <div class="text-h4 font-weight-bold">${{ netProfit.toFixed(2) }}</div>
                        </div>
                        <VIcon icon="tabler-cash" size="48" class="opacity-50" />
                    </VCardText>
                </VCard>
            </VCol>
        </VRow>

        <VRow v-if="!loading">
            <!-- Income Categories Column -->
            <VCol cols="12" md="6">
                <VCard class="h-100">
                    <VCardTitle class="bg-success text-white pa-4 text-h6 d-flex justify-space-between">
                        <span>Income</span>
                        <span>${{ totalIncome.toFixed(2) }}</span>
                    </VCardTitle>
                    <VList lines="one" class="py-0">
                        <VListItem v-for="item in incomeCategories" :key="item.category" class="border-b">
                            <VListItemTitle>{{ item.category }}</VListItemTitle>
                            <template #append>
                                <span class="font-weight-bold">${{ item.amount.toFixed(2) }}</span>
                            </template>
                        </VListItem>
                    </VList>
                </VCard>
            </VCol>

            <!-- Expense Categories Column -->
            <VCol cols="12" md="6">
                <VCard class="h-100">
                    <VCardTitle class="bg-error text-white pa-4 text-h6 d-flex justify-space-between">
                        <span>Expense</span>
                        <span>${{ totalExpense.toFixed(2) }}</span>
                    </VCardTitle>
                    <VList lines="one" class="py-0">
                        <VListItem v-for="item in expenseCategories" :key="item.category" class="border-b">
                            <VListItemTitle>{{ item.category }}</VListItemTitle>
                            <template #append>
                                <span class="font-weight-bold">${{ item.amount.toFixed(2) }}</span>
                            </template>
                        </VListItem>
                    </VList>
                </VCard>
            </VCol>
        </VRow>
    </div>
</template>
