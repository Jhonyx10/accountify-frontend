<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'

definePage({
    meta: {
        layout: 'default',
        title: 'Trial Balance',
    },
})

const loading = ref(true)
const startDate = ref('2024-03-01')
const endDate = ref('2024-03-31')

interface TrialBalanceLine {
    id: number
    code: string
    name: string
    type: string
    debit: number | null
    credit: number | null
}

const reportData = ref<TrialBalanceLine[]>([])

const fetchReport = async () => {
    try {
        loading.value = true
        // Simulate API fetch delay
        await new Promise(resolve => setTimeout(resolve, 800))

        reportData.value = [
            { id: 1, code: '1000', name: 'Cash', type: 'Asset', debit: 25500.00, credit: null },
            { id: 2, code: '1200', name: 'Accounts Receivable', type: 'Asset', debit: 10000.00, credit: null },
            { id: 3, code: '2000', name: 'Accounts Payable', type: 'Liability', debit: null, credit: 3500.00 },
            { id: 4, code: '2100', name: 'Corporate Credit Card', type: 'Liability', debit: null, credit: 1200.00 },
            { id: 5, code: '3000', name: 'Owner\'s Equity', type: 'Equity', debit: null, credit: 20000.00 },
            { id: 6, code: '3100', name: 'Retained Earnings', type: 'Equity', debit: null, credit: 10800.00 },
            { id: 7, code: '4000', name: 'Sales Revenue', type: 'Income', debit: null, credit: 15000.00 },
            { id: 8, code: '6000', name: 'Rent Expense', type: 'Expense', debit: 12000.00, credit: null },
            { id: 9, code: '6010', name: 'Utilities', type: 'Expense', debit: 3000.00, credit: null },
        ]

    } catch (error) {
        console.error('Failed to load trial balance', error)
    } finally {
        loading.value = false
    }
}

const totalDebit = computed(() => {
    return reportData.value.reduce((sum, item) => sum + (item.debit || 0), 0)
})

const totalCredit = computed(() => {
    return reportData.value.reduce((sum, item) => sum + (item.credit || 0), 0)
})

const isBalanced = computed(() => {
    return Math.abs(totalDebit.value - totalCredit.value) < 0.01
})

onMounted(() => {
    fetchReport()
})

const handleFilter = () => {
    fetchReport()
}
</script>

<template>
    <div>
        <div class="mb-6">
            <h2 class="text-h4 font-weight-bold mb-1">
                Trial Balance
            </h2>
            <p class="text-body-2 text-medium-emphasis">
                Verify that total debits equal total credits across all accounts for a specific period.
            </p>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <AppDateTimePicker v-model="startDate" label="Start Date"
                            prepend-inner-icon="tabler-calendar" />
                    </VCol>
                    <VCol cols="12" md="4">
                        <AppDateTimePicker v-model="endDate" label="End Date" prepend-inner-icon="tabler-calendar" />
                    </VCol>
                    <VCol cols="12" md="4" class="d-flex align-end pb-1">
                        <VBtn color="primary" @click="handleFilter" :loading="loading" prepend-icon="tabler-report">
                            Run Report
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

            <template v-else-if="reportData.length > 0">
                <!-- Header -->
                <div class="bg-var-theme-surface border-b pa-8 text-center position-relative">
                    <h3 class="text-h4 font-weight-bold mb-2">Trial Balance</h3>
                    <div class="text-subtitle-1 text-medium-emphasis">{{ startDate }} to {{ endDate }}</div>

                    <VAlert v-if="!isBalanced" type="error" variant="tonal" class="mt-4 text-left mx-auto"
                        style="max-width: 500px;">
                        Warning: The trial balance is out of balance.
                    </VAlert>
                </div>

                <div class="report-section px-4 py-4">
                    <VTable class="text-no-wrap ledger-table">
                        <thead class="bg-var-theme-surface border-b">
                            <tr>
                                <th class="text-uppercase text-caption font-weight-bold" style="width: 15%;">Account
                                    Code</th>
                                <th class="text-uppercase text-caption font-weight-bold" style="width: 45%;">Account
                                    Name</th>
                                <th class="text-uppercase text-caption font-weight-bold text-right" style="width: 20%;">
                                    Debit</th>
                                <th class="text-uppercase text-caption font-weight-bold text-right" style="width: 20%;">
                                    Credit</th>
                            </tr>
                        </thead>
                        <tbody>
                            <!-- Account Rows -->
                            <tr v-for="item in reportData" :key="item.id">
                                <td class="py-3 px-4 text-medium-emphasis font-weight-medium">{{ item.code }}</td>
                                <td class="py-3 px-4 font-weight-medium">
                                    {{ item.name }}
                                    <VChip size="x-small" variant="tonal" class="ml-2" color="secondary">{{ item.type }}
                                    </VChip>
                                </td>
                                <td class="py-3 px-4 text-right">
                                    <span v-if="item.debit">₱{{ item.debit.toLocaleString('en-PH', {
                                        minimumFractionDigits: 2 }) }}</span>
                                </td>
                                <td class="py-3 px-4 text-right">
                                    <span v-if="item.credit">₱{{ item.credit.toLocaleString('en-PH', {
                                        minimumFractionDigits: 2 }) }}</span>
                                </td>
                            </tr>
                        </tbody>
                        <tfoot class="bg-var-theme-surface">
                            <tr>
                                <td colspan="2" class="text-right py-4 px-4 font-weight-bold text-uppercase text-h6">
                                    Totals
                                </td>
                                <td class="text-right py-4 px-4 font-weight-bold text-h6"
                                    :class="isBalanced ? 'text-success' : 'text-error'">
                                    ₱{{ totalDebit.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                                </td>
                                <td class="text-right py-4 px-4 font-weight-bold text-h6"
                                    :class="isBalanced ? 'text-success' : 'text-error'">
                                    ₱{{ totalCredit.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                                </td>
                            </tr>
                        </tfoot>
                    </VTable>
                </div>
            </template>

            <VCardText v-else class="text-center pa-10 text-medium-emphasis">
                <VIcon icon="tabler-file-off" size="64" color="secondary" class="mb-4 opacity-50" />
                <div class="text-h6 mb-2">No Data Available</div>
                <p>There are no accounts with balances in the selected period.</p>
            </VCardText>
        </VCard>
    </div>
</template>

<style scoped>
.ledger-table th,
.ledger-table td {
    white-space: nowrap;
}

.report-section {
    max-width: 1000px;
    margin: 0 auto;
}

tfoot td {
    border-top: 2px solid rgba(var(--v-theme-primary), 0.5) !important;
}
</style>
