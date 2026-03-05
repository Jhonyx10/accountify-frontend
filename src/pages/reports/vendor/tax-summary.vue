<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'

definePage({
    meta: {
        title: 'Tax Summary',
    },
})

interface TaxSummary {
    taxName: string
    rate: string
    taxableAmount: number
    taxCollected: number
    taxPaid: number
}

const loading = ref(true)
const startDate = ref('')
const endDate = ref('')

const taxes = ref<TaxSummary[]>([])

const totalCollected = computed(() => taxes.value.reduce((sum, item) => sum + item.taxCollected, 0))
const totalPaid = computed(() => taxes.value.reduce((sum, item) => sum + item.taxPaid, 0))
const netTaxOwed = computed(() => totalCollected.value - totalPaid.value)

const headers = [
    { title: 'Tax Name', key: 'taxName', sortable: true },
    { title: 'Rate', key: 'rate', sortable: true },
    { title: 'Taxable Amount', key: 'taxableAmount', align: 'end' as const },
    { title: 'Tax Collected (Sales)', key: 'taxCollected', align: 'end' as const },
    { title: 'Tax Paid (Purchases)', key: 'taxPaid', align: 'end' as const },
]

const fetchReport = () => {
    loading.value = true

    // MOCK DATA
    setTimeout(() => {
        taxes.value = [
            { taxName: 'VAT', rate: '20%', taxableAmount: 50000.00, taxCollected: 10000.00, taxPaid: 2500.00 },
            { taxName: 'Sales Tax', rate: '8.5%', taxableAmount: 15000.00, taxCollected: 1275.00, taxPaid: 0 },
            { taxName: 'Import Duty', rate: '5%', taxableAmount: 5000.00, taxCollected: 0, taxPaid: 250.00 },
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
                    Tax Summary
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    A summary of taxes collected on sales and paid on purchases.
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
                <VCard class="bg-primary-lighten-1 text-white">
                    <VCardText class="pa-6 d-flex justify-space-between align-center">
                        <div>
                            <div class="text-subtitle-1 mb-1">Tax Collected</div>
                            <div class="text-h4 font-weight-bold">${{ totalCollected.toFixed(2) }}</div>
                        </div>
                        <VIcon icon="tabler-arrow-down-right" size="48" class="opacity-50" />
                    </VCardText>
                </VCard>
            </VCol>
            <VCol cols="12" md="4">
                <VCard class="bg-secondary text-white">
                    <VCardText class="pa-6 d-flex justify-space-between align-center">
                        <div>
                            <div class="text-subtitle-1 mb-1">Tax Paid</div>
                            <div class="text-h4 font-weight-bold">${{ totalPaid.toFixed(2) }}</div>
                        </div>
                        <VIcon icon="tabler-arrow-up-right" size="48" class="opacity-50" />
                    </VCardText>
                </VCard>
            </VCol>
            <VCol cols="12" md="4">
                <VCard :class="netTaxOwed >= 0 ? 'bg-warning text-white' : 'bg-success text-white'">
                    <VCardText class="pa-6 d-flex justify-space-between align-center">
                        <div>
                            <div class="text-subtitle-1 mb-1">{{ netTaxOwed >= 0 ? 'Net Tax Owed' : 'Net Tax Refundable'
                                }}</div>
                            <div class="text-h4 font-weight-bold">${{ Math.abs(netTaxOwed).toFixed(2) }}</div>
                        </div>
                        <VIcon icon="tabler-building-bank" size="48" class="opacity-50" />
                    </VCardText>
                </VCard>
            </VCol>
        </VRow>

        <!-- Data Table -->
        <VCard>
            <VDataTable :headers="headers" :items="taxes" :loading="loading" hover>
                <template #item.taxableAmount="{ item }">
                    ${{ item.taxableAmount.toFixed(2) }}
                </template>
                <template #item.taxCollected="{ item }">
                    <span class="text-success">${{ item.taxCollected.toFixed(2) }}</span>
                </template>
                <template #item.taxPaid="{ item }">
                    <span class="text-error">${{ item.taxPaid.toFixed(2) }}</span>
                </template>
                <template #no-data>
                    <div class="pa-8 text-center text-medium-emphasis">
                        <VIcon icon="tabler-receipt-tax" size="48" class="mb-2 opacity-50" />
                        <p>No tax records found for the selected period.</p>
                    </div>
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
