<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
    meta: {
        title: 'Accounts Payable',
    },
})

interface PayableItem {
    vendorName: string
    current: number
    days1To30: number
    days31To60: number
    days61To90: number
    over90: number
    total: number
}

const loading = ref(true)
const searchVendor = ref('')
const asOfDate = ref(new Date().toISOString().substring(0, 10))

const payables = ref<PayableItem[]>([])

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showMessage = (message: string) => {
    messageContent.value = message
    isMessageDialogVisible.value = true
}

const headers = [
    { title: 'Vendor', key: 'vendorName', sortable: true },
    { title: 'Current', key: 'current', align: 'end' as const },
    { title: '1 - 30 Days', key: 'days1To30', align: 'end' as const },
    { title: '31 - 60 Days', key: 'days31To60', align: 'end' as const },
    { title: '61 - 90 Days', key: 'days61To90', align: 'end' as const },
    { title: '> 90 Days', key: 'over90', align: 'end' as const },
    { title: 'Total', key: 'total', align: 'end' as const },
]

const fetchReport = () => {
    loading.value = true

    // MOCK DATA
    setTimeout(() => {
        payables.value = [
            { vendorName: 'AWS Services', current: 0, days1To30: 1200.00, days31To60: 0, days61To90: 0, over90: 0, total: 1200.00 },
            { vendorName: 'Cisco Systems', current: 0, days1To30: 0, days31To60: 0, days61To90: 0, over90: 0, total: 0 },
            { vendorName: 'Google Workspace', current: 150.00, days1To30: 0, days31To60: 0, days61To90: 0, over90: 0, total: 150.00 },
            { vendorName: 'Mailchimp', current: 0, days1To30: 0, days31To60: 45.00, days61To90: 0, over90: 0, total: 45.00 },
            { vendorName: 'WeWork', current: 0, days1To30: 0, days31To60: 0, days61To90: 0, over90: 2500.00, total: 2500.00 },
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

// Filtered items based on search
const filteredPayables = computed(() => {
    if (!searchVendor.value) return payables.value
    return payables.value.filter(item => item.vendorName.toLowerCase().includes(searchVendor.value.toLowerCase()))
})

// Grand totals computed
const grandTotals = computed(() => {
    return filteredPayables.value.reduce((acc, curr) => {
        acc.current += curr.current
        acc.days1To30 += curr.days1To30
        acc.days31To60 += curr.days31To60
        acc.days61To90 += curr.days61To90
        acc.over90 += curr.over90
        acc.total += curr.total
        return acc
    }, { current: 0, days1To30: 0, days31To60: 0, days61To90: 0, over90: 0, total: 0 })
})
</script>

<template>
    <div class="print-area">
        <!-- Page Header -->
        <div class="d-print-none d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    A/P Aging Summary
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Unpaid bills to your vendors, grouped by days past due.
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

        <VCard class="mb-6 d-print-none">
            <VCardText>
                <VRow align="center">
                    <VCol cols="12" md="4">
                        <VTextField v-model="searchVendor" label="Search Vendor" variant="outlined" hide-details
                            clearable prepend-inner-icon="tabler-search" />
                    </VCol>
                    <VCol cols="12" md="3">
                        <AppDateTimePicker v-model="asOfDate" label="As of Date" variant="outlined" hide-details />
                    </VCol>
                    <VCol cols="12" md="2">
                        <VBtn color="primary" block @click="fetchReport" height="40">
                            Apply
                        </VBtn>
                    </VCol>
                </VRow>
            </VCardText>
        </VCard>

        <!-- Print Header -->
        <div class="d-none d-print-block text-center mb-6">
            <h2 class="text-h5 font-weight-bold">Accountify Solutions</h2>
            <h3 class="text-h6">A/P Aging Summary</h3>
            <p class="text-medium-emphasis">As of {{ asOfDate }}</p>
        </div>

        <!-- Data Table -->
        <VCard flat class="border" :class="{ 'd-print-border-none': false }">
            <VDataTable :headers="headers" :items="filteredPayables" :loading="loading" hover items-per-page="-1"
                hide-default-footer class="qbo-table position-relative">
                <template #item.current="{ item }">
                    <span :class="{ 'text-medium-emphasis': item.current === 0 }">{{ formatCurrency(item.current)
                        }}</span>
                </template>
                <template #item.days1To30="{ item }">
                    <span :class="{ 'text-medium-emphasis': item.days1To30 === 0 }">{{ formatCurrency(item.days1To30)
                        }}</span>
                </template>
                <template #item.days31To60="{ item }">
                    <span
                        :class="{ 'text-medium-emphasis': item.days31To60 === 0, 'text-warning font-weight-bold': item.days31To60 > 0 }">{{
                            formatCurrency(item.days31To60) }}</span>
                </template>
                <template #item.days61To90="{ item }">
                    <span
                        :class="{ 'text-medium-emphasis': item.days61To90 === 0, 'text-error font-weight-bold': item.days61To90 > 0 }">{{
                            formatCurrency(item.days61To90) }}</span>
                </template>
                <template #item.over90="{ item }">
                    <span
                        :class="{ 'text-medium-emphasis': item.over90 === 0, 'text-error font-weight-black': item.over90 > 0 }">{{
                        formatCurrency(item.over90) }}</span>
                </template>
                <template #item.total="{ item }">
                    <span class="font-weight-bold">{{ formatCurrency(item.total) }}</span>
                </template>

                <template #body.append v-if="filteredPayables.length > 0">
                    <tr class="bg-primary-lighten-4 font-weight-bold">
                        <td class="text-h6 pt-4 pb-4 px-6">TOTAL</td>
                        <td class="text-right border-double-bottom pt-4 pb-4 px-4">{{
                            formatCurrency(grandTotals.current) }}</td>
                        <td class="text-right border-double-bottom pt-4 pb-4 px-4">{{
                            formatCurrency(grandTotals.days1To30) }}</td>
                        <td class="text-right border-double-bottom pt-4 pb-4 px-4">{{
                            formatCurrency(grandTotals.days31To60) }}</td>
                        <td class="text-right border-double-bottom pt-4 pb-4 px-4">{{
                            formatCurrency(grandTotals.days61To90) }}</td>
                        <td class="text-right border-double-bottom pt-4 pb-4 px-4">{{ formatCurrency(grandTotals.over90)
                            }}</td>
                        <td class="text-right border-double-bottom pt-4 pb-4 px-4 text-primary text-h6">{{
                            formatCurrency(grandTotals.total) }}</td>
                    </tr>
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
