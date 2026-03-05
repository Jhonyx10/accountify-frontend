<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'

definePage({
    meta: {
        title: 'Expense Summary',
    },
})

interface ExpenseItem {
    date: string
    category: string
    vendor: string
    amount: number
}

const loading = ref(true)
const startDate = ref('')
const endDate = ref('')

const expenses = ref<ExpenseItem[]>([])

const totalExpense = computed(() => expenses.value.reduce((sum, item) => sum + item.amount, 0))

const headers = [
    { title: 'Date', key: 'date', sortable: true },
    { title: 'Category', key: 'category', sortable: true },
    { title: 'Vendor', key: 'vendor', sortable: true },
    { title: 'Amount', key: 'amount', align: 'end' as const },
]

const fetchReport = () => {
    loading.value = true

    // MOCK DATA
    setTimeout(() => {
        expenses.value = [
            { date: '2026-03-02', category: 'Software Subscriptions', vendor: 'GitHub', amount: 45.00 },
            { date: '2026-03-05', category: 'Software Subscriptions', vendor: 'AWS Services', amount: 1200.00 },
            { date: '2026-03-10', category: 'Rent', vendor: 'WeWork', amount: 2500.00 },
            { date: '2026-03-12', category: 'Office Supplies', vendor: 'OfficeMax', amount: 450.00 },
            { date: '2026-03-15', category: 'Marketing', vendor: 'Facebook Ads', amount: 800.00 },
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
                    Expense Summary
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    A detailed breakdown of all expenses incurred.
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

        <!-- Summary Card -->
        <VRow class="mb-6" v-if="expenses.length > 0">
            <VCol cols="12" md="4">
                <VCard class="bg-error text-white">
                    <VCardText class="pa-6 d-flex justify-space-between align-center">
                        <div>
                            <div class="text-subtitle-1 mb-1">Total Expenses</div>
                            <div class="text-h4 font-weight-bold">${{ totalExpense.toFixed(2) }}</div>
                        </div>
                        <VIcon icon="tabler-trending-down" size="48" class="opacity-50" />
                    </VCardText>
                </VCard>
            </VCol>
        </VRow>

        <!-- Data Table -->
        <VCard>
            <VDataTable :headers="headers" :items="expenses" :loading="loading" hover>
                <template #item.amount="{ item }">
                    <span class="font-weight-medium text-error">${{ item.amount.toFixed(2) }}</span>
                </template>
                <template #no-data>
                    <div class="pa-8 text-center text-medium-emphasis">
                        <VIcon icon="tabler-receipt-off" size="48" class="mb-2 opacity-50" />
                        <p>No expense records found for the selected period.</p>
                    </div>
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
