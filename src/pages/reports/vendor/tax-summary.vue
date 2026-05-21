<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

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
const startDate = ref(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().substring(0, 10))
const endDate = ref(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().substring(0, 10))

const taxes = ref<TaxSummary[]>([])

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showMessage = (message: string) => {
    messageContent.value = message
    isMessageDialogVisible.value = true
}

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

const exportExcel = () => {
    showMessage("Exporting to Excel (Mock)")
}

const formatCurrency = (value: number) => {
    if (value === 0) return '-'
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value)
}
</script>

<template>
    <div class="print-area">
        <!-- Page Header -->
        <div class="d-print-none d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Tax Summary
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    A summary of taxes collected on sales and paid on purchases.
                </p>
            </div>
            <div>
                <VBtn color="secondary" prepend-icon="tabler-download" @click="exportExcel" variant="tonal"
                    class="mr-2">
                    Export
                </VBtn>
                <VBtn color="primary" prepend-icon="tabler-printer" @click="printReport" variant="tonal">
                    Print
                </VBtn>
            </div>
        </div>

        <!-- Filters -->
        <VCard class="mb-6 d-print-none">
            <VCardText>
                <VRow align="center">
                    <VCol cols="12" md="3">
                        <AppDateTimePicker v-model="startDate" label="Start Date" variant="outlined" hide-details />
                    </VCol>
                    <VCol cols="12" md="3">
                        <AppDateTimePicker v-model="endDate" label="End Date" variant="outlined" hide-details />
                    </VCol>
                    <VCol cols="12" md="2">
                        <VBtn color="primary" block @click="fetchReport" height="40">
                            Apply
                        </VBtn>
                    </VCol>
                </VRow>
            </VCardText>
        </VCard>

        <VProgressLinear v-if="loading" indeterminate color="primary" class="mb-4 d-print-none" rounded />

        <!-- Summary Cards -->
        <VRow class="mb-6 d-print-none" v-if="!loading">
            <VCol cols="12" md="4">
                <VCard class="bg-primary-lighten-1 text-white">
                    <VCardText class="pa-6 d-flex justify-space-between align-center">
                        <div>
                            <div class="text-subtitle-1 mb-1">Tax Collected</div>
                            <div class="text-h4 font-weight-bold">{{ formatCurrency(totalCollected) }}</div>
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
                            <div class="text-h4 font-weight-bold">{{ formatCurrency(totalPaid) }}</div>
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
                            <div class="text-h4 font-weight-bold">{{ formatCurrency(Math.abs(netTaxOwed)) }}</div>
                        </div>
                        <VIcon icon="tabler-building-bank" size="48" class="opacity-50" />
                    </VCardText>
                </VCard>
            </VCol>
        </VRow>

        <!-- Print Header -->
        <div class="d-none d-print-block text-center mb-6 mt-4">
            <h2 class="text-h5 font-weight-bold">Accountify Solutions</h2>
            <h3 class="text-h6">Tax Summary</h3>
            <p class="text-medium-emphasis">{{ startDate }} to {{ endDate }}</p>
        </div>

        <!-- Data Table -->
        <VCard flat class="border" :class="{ 'd-print-border-none': false }" v-if="!loading">
            <VDataTable :headers="headers" :items="taxes" hover items-per-page="-1" hide-default-footer
                class="qbo-table position-relative">
                <template #item.taxableAmount="{ item }">
                    <span class="font-weight-medium">{{ formatCurrency(item.taxableAmount) }}</span>
                </template>
                <template #item.taxCollected="{ item }">
                    <span class="text-success font-weight-medium">{{ formatCurrency(item.taxCollected) }}</span>
                </template>
                <template #item.taxPaid="{ item }">
                    <span class="text-error font-weight-medium">{{ formatCurrency(item.taxPaid) }}</span>
                </template>

                <template #body.append v-if="taxes.length > 0">
                    <tr class="bg-surface-variant font-weight-bold">
                        <td colspan="3" class="text-h6 pt-4 pb-4 px-6 text-uppercase text-right">Totals</td>
                        <td class="text-right border-double-bottom pt-4 pb-4 px-4 text-success text-h6">{{
                            formatCurrency(totalCollected) }}</td>
                        <td class="text-right border-double-bottom pt-4 pb-4 px-4 text-error text-h6">{{
                            formatCurrency(totalPaid) }}</td>
                    </tr>
                </template>

                <template #no-data>
                    <div class="pa-8 text-center text-medium-emphasis">
                        <VIcon icon="tabler-receipt-tax" size="48" class="mb-2 opacity-50" />
                        <p>No tax records found for the selected period.</p>
                    </div>
                </template>
            </VDataTable>
        </VCard>

        <MessageDialog v-model:isDialogVisible="isMessageDialogVisible" :message="messageContent" />
    </div>
</template>

<style scoped>
.border-double-bottom {
    border-bottom: 3px double rgba(var(--v-border-color), var(--v-border-opacity));
}

@media print {
    .d-print-none {
        display: none !important;
    }

    .print-area {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        background-color: white;
        /* Ensure white background on print */
    }

    body * {
        visibility: hidden;
    }

    .print-area,
    .print-area * {
        visibility: visible;
    }
}
</style>
