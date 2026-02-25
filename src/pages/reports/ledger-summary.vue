<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        layout: 'default',
        title: 'Ledger Summary',
    },
})

interface LedgerTransaction {
    id: number
    date: string
    reference: string
    description: string
    debit: number | null
    credit: number | null
    balance: number // Running balance
}

const loading = ref(true)
const selectedAccount = ref<number | null>(1)
const startDate = ref('2024-03-01')
const endDate = ref('2024-03-31')

const accounts = [
    { title: '1000 - Cash', value: 1 },
    { title: '1200 - Accounts Receivable', value: 2 },
    { title: '2000 - Accounts Payable', value: 3 },
    { title: '4000 - Sales Revenue', value: 5 },
]

const transactions = ref<LedgerTransaction[]>([])

const headers = [
    { title: 'Date', key: 'date', sortable: false },
    { title: 'Reference', key: 'reference', sortable: false },
    { title: 'Description', key: 'description', sortable: false },
    { title: 'Debit', key: 'debit', sortable: false, align: 'end' },
    { title: 'Credit', key: 'credit', sortable: false, align: 'end' },
    { title: 'Balance', key: 'balance', sortable: false, align: 'end' },
]

const beginningBalance = ref(15000.00)
const endingBalance = ref(14500.00)
const totalDebit = ref(1500.00)
const totalCredit = ref(2000.00)

const fetchReport = async () => {
    try {
        loading.value = true
        // Simulate API fetch
        await new Promise(resolve => setTimeout(resolve, 800))

        if (selectedAccount.value === 1) {
            transactions.value = [
                { id: 1, date: '2024-03-05', reference: 'INV-2024-001 (Payment)', description: 'Payment received from Acme Corp', debit: 1500.00, credit: null, balance: 16500.00 },
                { id: 2, date: '2024-03-12', reference: 'BILL-1092 (Payment)', description: 'Paid electricity bill', debit: null, credit: 350.00, balance: 16150.00 },
                { id: 3, date: '2024-03-22', reference: 'CHK-10045', description: 'Office supplies', debit: null, credit: 150.00, balance: 16000.00 },
                { id: 4, date: '2024-03-28', reference: 'JE-0001', description: 'Owner draw', debit: null, credit: 1500.00, balance: 14500.00 },
            ]
        } else {
            transactions.value = []
            beginningBalance.value = 0
            endingBalance.value = 0
            totalDebit.value = 0
            totalCredit.value = 0
        }

    } catch (error) {
        console.error('Failed to load ledger summary', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchReport()
})

const handleFilter = () => {
    fetchReport()
}

</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="mb-6">
            <h2 class="text-h4 font-weight-bold mb-1">
                Ledger Summary
            </h2>
            <p class="text-body-2 text-medium-emphasis">
                View detailed running balances and transaction history for specific accounts.
            </p>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VSelect v-model="selectedAccount" :items="accounts" label="Account"
                            placeholder="Select Account" @update:model-value="handleFilter"
                            prepend-inner-icon="tabler-building-bank" />
                    </VCol>
                    <VCol cols="12" md="3">
                        <AppDateTimePicker v-model="startDate" label="Start Date" @update:model-value="handleFilter"
                            prepend-inner-icon="tabler-calendar" />
                    </VCol>
                    <VCol cols="12" md="3">
                        <AppDateTimePicker v-model="endDate" label="End Date" @update:model-value="handleFilter"
                            prepend-inner-icon="tabler-calendar" />
                    </VCol>
                    <VCol cols="12" md="2" class="d-flex align-end pb-1">
                        <VBtn color="primary" block @click="handleFilter" :loading="loading"
                            prepend-icon="tabler-report">
                            Run
                        </VBtn>
                    </VCol>
                </VRow>
            </VCardText>
        </VCard>

        <!-- Report Data -->
        <VCard class="overflow-hidden">
            <VCardText v-if="loading" class="text-center pa-10">
                <VProgressCircular indeterminate color="primary" size="48" />
            </VCardText>

            <template v-else-if="transactions.length > 0">
                <div class="bg-var-theme-surface border-b pa-6 text-center">
                    <h3 class="text-h5 font-weight-bold mb-1">{{accounts.find(a => a.value === selectedAccount)?.title
                        }}</h3>
                    <div class="text-medium-emphasis">{{ startDate }} to {{ endDate }}</div>
                </div>

                <VTable class="text-no-wrap ledger-table">
                    <thead class="bg-var-theme-surface">
                        <tr>
                            <th class="text-uppercase text-caption font-weight-bold" v-for="h in headers" :key="h.key"
                                :class="h.align === 'end' ? 'text-right' : ''">
                                {{ h.title }}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <!-- Beginning Balance Row -->
                        <tr class="bg-var-theme-background">
                            <td colspan="5" class="text-right py-3 px-4 font-weight-medium text-medium-emphasis">
                                Beginning Balance as of {{ startDate }}
                            </td>
                            <td class="text-right py-3 px-4 font-weight-bold">
                                ₱{{ beginningBalance.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                            </td>
                        </tr>

                        <!-- Transactions -->
                        <tr v-for="t in transactions" :key="t.id">
                            <td class="py-3 px-4">{{ t.date }}</td>
                            <td class="py-3 px-4 text-primary font-weight-medium">{{ t.reference }}</td>
                            <td class="py-3 px-4 text-medium-emphasis">{{ t.description }}</td>
                            <td class="py-3 px-4 text-right">
                                <span v-if="t.debit">₱{{ t.debit.toLocaleString('en-PH', { minimumFractionDigits: 2 })
                                    }}</span>
                            </td>
                            <td class="py-3 px-4 text-right">
                                <span v-if="t.credit">₱{{ t.credit.toLocaleString('en-PH', { minimumFractionDigits: 2 })
                                    }}</span>
                            </td>
                            <td class="py-3 px-4 text-right font-weight-medium">
                                ₱{{ t.balance.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                            </td>
                        </tr>

                        <!-- Totals Row -->
                        <tr class="bg-var-theme-background border-t border-b">
                            <td colspan="3" class="text-right py-3 px-4 font-weight-medium text-uppercase text-caption">
                                Totals for Period
                            </td>
                            <td class="text-right py-3 px-4 font-weight-bold">
                                ₱{{ totalDebit.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                            </td>
                            <td class="text-right py-3 px-4 font-weight-bold">
                                ₱{{ totalCredit.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                            </td>
                            <td></td>
                        </tr>

                        <!-- Ending Balance Row -->
                        <tr class="bg-var-theme-surface">
                            <td colspan="5" class="text-right py-4 px-4 font-weight-bold text-uppercase">
                                Ending Balance as of {{ endDate }}
                            </td>
                            <td class="text-right py-4 px-4 font-weight-bold text-primary text-h6">
                                ₱{{ endingBalance.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                            </td>
                        </tr>
                    </tbody>
                </VTable>
            </template>

            <VCardText v-else class="text-center pa-10 text-medium-emphasis">
                <VIcon icon="tabler-report-search" size="64" color="secondary" class="mb-4 opacity-50" />
                <div class="text-h6 mb-2">No Transactions Found</div>
                <p>There is no ledger activity for this account in the selected date range.</p>
            </VCardText>
        </VCard>
    </div>
</template>

<style scoped>
.ledger-table th,
.ledger-table td {
    white-space: nowrap;
}
</style>
