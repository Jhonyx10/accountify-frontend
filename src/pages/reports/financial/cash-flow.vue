<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Cash Flow',
    },
})

const loading = ref(true)
const startDate = ref('')
const endDate = ref('')

interface CashFlowItem {
    description: string
    amount: number
}

const operatingActivities = ref<CashFlowItem[]>([])
const investingActivities = ref<CashFlowItem[]>([])
const financingActivities = ref<CashFlowItem[]>([])

const fetchReport = () => {
    loading.value = true

    // MOCK DATA
    setTimeout(() => {
        operatingActivities.value = [
            { description: 'Net Income', amount: 45000.00 },
            { description: 'Depreciation', amount: 5000.00 },
            { description: 'Increase in Accounts Receivable', amount: -15000.00 },
            { description: 'Increase in Accounts Payable', amount: 10000.00 },
        ]

        investingActivities.value = [
            { description: 'Purchase of Equipment', amount: -25000.00 },
        ]

        financingActivities.value = [
            { description: 'Proceeds from Loan', amount: 50000.00 },
            { description: 'Dividends Paid', amount: -10000.00 },
        ]

        loading.value = false
    }, 600)
}

const calculateTotal = (activities: CashFlowItem[]) => {
    return activities.reduce((sum, item) => sum + item.amount, 0)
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
                    Cash Flow Statement
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Details of cash inflows and outflows during a specific period.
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

        <!-- Report Content -->
        <VCard v-if="!loading">
            <!-- Operating Activities -->
            <VCardTitle class="bg-surface-variant pa-4 text-h6 border-b">
                Cash Flow from Operating Activities
            </VCardTitle>
            <VList lines="one" class="py-0">
                <VListItem v-for="(item, index) in operatingActivities" :key="index" class="border-b">
                    <VListItemTitle>{{ item.description }}</VListItemTitle>
                    <template #append>
                        <span :class="item.amount < 0 ? 'text-error font-weight-bold' : 'font-weight-bold'">
                            {{ item.amount < 0 ? '-' : '' }}${{ Math.abs(item.amount).toFixed(2) }} </span>
                    </template>
                </VListItem>
                <VListItem class="bg-primary-lighten-2 text-white font-weight-bold">
                    <VListItemTitle>Net Cash from Operating Activities</VListItemTitle>
                    <template #append>
                        <span>${{ calculateTotal(operatingActivities).toFixed(2) }}</span>
                    </template>
                </VListItem>
            </VList>

            <!-- Investing Activities -->
            <VCardTitle class="bg-surface-variant pa-4 text-h6 border-t border-b mt-4">
                Cash Flow from Investing Activities
            </VCardTitle>
            <VList lines="one" class="py-0">
                <VListItem v-for="(item, index) in investingActivities" :key="index" class="border-b">
                    <VListItemTitle>{{ item.description }}</VListItemTitle>
                    <template #append>
                        <span :class="item.amount < 0 ? 'text-error font-weight-bold' : 'font-weight-bold'">
                            {{ item.amount < 0 ? '-' : '' }}${{ Math.abs(item.amount).toFixed(2) }} </span>
                    </template>
                </VListItem>
                <VListItem class="bg-primary-lighten-2 text-white font-weight-bold">
                    <VListItemTitle>Net Cash from Investing Activities</VListItemTitle>
                    <template #append>
                        <span :class="calculateTotal(investingActivities) < 0 ? 'text-white' : ''">
                            {{ calculateTotal(investingActivities) < 0 ? '-' : '' }}${{
                                Math.abs(calculateTotal(investingActivities)).toFixed(2) }} </span>
                    </template>
                </VListItem>
            </VList>

            <!-- Financing Activities -->
            <VCardTitle class="bg-surface-variant pa-4 text-h6 border-t border-b mt-4">
                Cash Flow from Financing Activities
            </VCardTitle>
            <VList lines="one" class="py-0">
                <VListItem v-for="(item, index) in financingActivities" :key="index" class="border-b">
                    <VListItemTitle>{{ item.description }}</VListItemTitle>
                    <template #append>
                        <span :class="item.amount < 0 ? 'text-error font-weight-bold' : 'font-weight-bold'">
                            {{ item.amount < 0 ? '-' : '' }}${{ Math.abs(item.amount).toFixed(2) }} </span>
                    </template>
                </VListItem>
                <VListItem class="bg-primary-lighten-2 text-white font-weight-bold">
                    <VListItemTitle>Net Cash from Financing Activities</VListItemTitle>
                    <template #append>
                        <span>${{ calculateTotal(financingActivities).toFixed(2) }}</span>
                    </template>
                </VListItem>
            </VList>

            <!-- Net Increase in Cash -->
            <VCardText class="pa-6 border-t mt-4 d-flex justify-space-between align-center bg-success text-white">
                <span class="text-h6">Net Increase (Decrease) in Cash</span>
                <span class="text-h5 font-weight-bold">
                    ${{ (calculateTotal(operatingActivities) + calculateTotal(investingActivities) +
                        calculateTotal(financingActivities)).toFixed(2) }}
                </span>
            </VCardText>
        </VCard>
    </div>
</template>
