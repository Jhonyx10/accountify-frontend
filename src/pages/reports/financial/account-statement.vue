<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Account Statement',
    },
})

interface Transaction {
    date: string
    reference: string
    description: string
    debit: number
    credit: number
    balance: number
}

const loading = ref(true)
const transactions = ref<Transaction[]>([])
const accounts = ref([{ title: 'Cash (1001)', value: 1 }, { title: 'Bank Account (1002)', value: 2 }])
const selectedAccount = ref<number | null>(1)
const startDate = ref('')
const endDate = ref('')

const openingBalance = ref(0)
const closingBalance = ref(0)

const headers = [
    { title: 'Date', key: 'date', sortable: true },
    { title: 'Reference', key: 'reference', sortable: true },
    { title: 'Description', key: 'description' },
    { title: 'Debit', key: 'debit', align: 'end' as const },
    { title: 'Credit', key: 'credit', align: 'end' as const },
    { title: 'Balance', key: 'balance', align: 'end' as const },
]

const fetchReport = () => {
    loading.value = true

    // MOCK DATA
    setTimeout(() => {
        if (!selectedAccount.value) {
            transactions.value = []
            loading.value = false
            return
        }

        openingBalance.value = 5000.00
        closingBalance.value = 6500.00

        transactions.value = [
            { date: '2026-03-01', reference: 'TRX-001', description: 'Opening Balance', debit: 0, credit: 0, balance: 5000.00 },
            { date: '2026-03-05', reference: 'INV-1002', description: 'Payment from Acme Corp', debit: 2000.00, credit: 0, balance: 7000.00 },
            { date: '2026-03-10', reference: 'BILL-55', description: 'Office Supplies', debit: 0, credit: 500.00, balance: 6500.00 },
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
                    Account Statement
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    View transactions and balances for a specific account.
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
                    <VCol cols="12" md="4">
                        <VSelect v-model="selectedAccount" :items="accounts" label="Account" variant="outlined"
                            hide-details />
                    </VCol>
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

        <!-- Summary Cards -->
        <VRow class="mb-6" v-if="transactions.length > 0">
            <VCol cols="12" md="6">
                <VCard class="bg-primary-lighten-1 text-white">
                    <VCardText class="pa-6 d-flex justify-space-between align-center">
                        <div>
                            <div class="text-subtitle-1 mb-1">Opening Balance</div>
                            <div class="text-h4 font-weight-bold">${{ openingBalance.toFixed(2) }}</div>
                        </div>
                        <VIcon icon="tabler-currency-dollar" size="48" class="opacity-50" />
                    </VCardText>
                </VCard>
            </VCol>
            <VCol cols="12" md="6">
                <VCard class="bg-success text-white">
                    <VCardText class="pa-6 d-flex justify-space-between align-center">
                        <div>
                            <div class="text-subtitle-1 mb-1">Closing Balance</div>
                            <div class="text-h4 font-weight-bold">${{ closingBalance.toFixed(2) }}</div>
                        </div>
                        <VIcon icon="tabler-wallet" size="48" class="opacity-50" />
                    </VCardText>
                </VCard>
            </VCol>
        </VRow>

        <!-- Data Table -->
        <VCard>
            <VDataTable :headers="headers" :items="transactions" :loading="loading" hover>
                <template #item.debit="{ item }">
                    <span v-if="item.debit > 0" class="text-success">${{ item.debit.toFixed(2) }}</span>
                    <span v-else>-</span>
                </template>
                <template #item.credit="{ item }">
                    <span v-if="item.credit > 0" class="text-error">${{ item.credit.toFixed(2) }}</span>
                    <span v-else>-</span>
                </template>
                <template #item.balance="{ item }">
                    <span class="font-weight-bold">${{ item.balance.toFixed(2) }}</span>
                </template>
                <template #no-data>
                    <div class="pa-8 text-center text-medium-emphasis">
                        <VIcon icon="tabler-file-report" size="48" class="mb-2 opacity-50" />
                        <p>No transactions found for the selected account and period.</p>
                    </div>
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
