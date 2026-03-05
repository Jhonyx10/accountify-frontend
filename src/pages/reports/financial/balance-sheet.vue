<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'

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

const loading = ref(true)
const asOfDate = ref(new Date().toISOString().substring(0, 10))

const assets = ref<Account[]>([])
const liabilities = ref<Account[]>([])
const equity = ref<Account[]>([])

const totalAssets = computed(() => assets.value.reduce((sum, item) => sum + item.balance, 0))
const totalLiabilities = computed(() => liabilities.value.reduce((sum, item) => sum + item.balance, 0))
const totalEquity = computed(() => equity.value.reduce((sum, item) => sum + item.balance, 0))

const fetchReport = () => {
    loading.value = true

    // MOCK DATA
    setTimeout(() => {
        assets.value = [
            { code: '1001', name: 'Cash', balance: 50000.00 },
            { code: '1002', name: 'Bank Account', balance: 150000.00 },
            { code: '1200', name: 'Accounts Receivable', balance: 25000.00 },
            { code: '1500', name: 'Inventory', balance: 45000.00 },
        ]

        liabilities.value = [
            { code: '2000', name: 'Accounts Payable', balance: 15000.00 },
            { code: '2100', name: 'Credit Card', balance: 5000.00 },
            { code: '2500', name: 'Long Term Loan', balance: 100000.00 },
        ]

        equity.value = [
            { code: '3000', name: 'Owner\'s Equity', balance: 100000.00 },
            { code: '3900', name: 'Retained Earnings', balance: 50000.00 },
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
                    Balance Sheet
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    A snapshot of your company's financial position at a specific point in time.
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-printer" @click="printReport" variant="tonal">
                Print
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow align="center">
                    <VCol cols="12" md="4">
                        <VTextField v-model="asOfDate" type="date" label="As of Date" variant="outlined" hide-details />
                    </VCol>
                    <VCol cols="12" md="2">
                        <VBtn color="primary" block @click="fetchReport" height="40">
                            Apply
                        </VBtn>
                    </VCol>
                </VRow>
            </VCardText>
        </VCard>

        <VProgressLinear v-if="loading" indeterminate color="primary" class="mb-4" rounded />

        <VRow v-if="!loading">
            <!-- Assets Column -->
            <VCol cols="12" md="6">
                <VCard class="h-100">
                    <VCardTitle class="bg-primary text-white pa-4 text-h6 d-flex justify-space-between">
                        <span>Assets</span>
                        <span>${{ totalAssets.toFixed(2) }}</span>
                    </VCardTitle>
                    <VList lines="one">
                        <VListItem v-for="item in assets" :key="item.code" class="border-b">
                            <VListItemTitle class="font-weight-medium">
                                {{ item.name }}
                                <span class="text-caption text-medium-emphasis ml-2">({{ item.code }})</span>
                            </VListItemTitle>
                            <template #append>
                                <span class="font-weight-bold">${{ item.balance.toFixed(2) }}</span>
                            </template>
                        </VListItem>
                    </VList>
                </VCard>
            </VCol>

            <!-- Liabilities & Equity Column -->
            <VCol cols="12" md="6">
                <!-- Liabilities -->
                <VCard class="mb-6">
                    <VCardTitle class="bg-error text-white pa-4 text-h6 d-flex justify-space-between">
                        <span>Liabilities</span>
                        <span>${{ totalLiabilities.toFixed(2) }}</span>
                    </VCardTitle>
                    <VList lines="one">
                        <VListItem v-for="item in liabilities" :key="item.code" class="border-b">
                            <VListItemTitle class="font-weight-medium">
                                {{ item.name }}
                                <span class="text-caption text-medium-emphasis ml-2">({{ item.code }})</span>
                            </VListItemTitle>
                            <template #append>
                                <span class="font-weight-bold">${{ item.balance.toFixed(2) }}</span>
                            </template>
                        </VListItem>
                    </VList>
                </VCard>

                <!-- Equity -->
                <VCard>
                    <VCardTitle class="bg-success text-white pa-4 text-h6 d-flex justify-space-between">
                        <span>Equity</span>
                        <span>${{ totalEquity.toFixed(2) }}</span>
                    </VCardTitle>
                    <VList lines="one">
                        <VListItem v-for="item in equity" :key="item.code" class="border-b">
                            <VListItemTitle class="font-weight-medium">
                                {{ item.name }}
                                <span class="text-caption text-medium-emphasis ml-2">({{ item.code }})</span>
                            </VListItemTitle>
                            <template #append>
                                <span class="font-weight-bold">${{ item.balance.toFixed(2) }}</span>
                            </template>
                        </VListItem>
                    </VList>
                </VCard>

                <!-- Verification -->
                <VAlert :color="(totalAssets === (totalLiabilities + totalEquity)) ? 'success' : 'error'"
                    :icon="(totalAssets === (totalLiabilities + totalEquity)) ? 'tabler-check' : 'tabler-alert-triangle'"
                    class="mt-6" variant="tonal">
                    <div class="d-flex justify-space-between align-center font-weight-bold">
                        <span>Total Liabilities & Equity</span>
                        <span>${{ (totalLiabilities + totalEquity).toFixed(2) }}</span>
                    </div>
                </VAlert>
            </VCol>
        </VRow>
    </div>
</template>
