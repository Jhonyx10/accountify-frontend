<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
    meta: {
        title: 'Bill Summary',
    },
})

interface BillItem {
    billNumber: string
    vendorName: string
    status: 'Draft' | 'Open' | 'Paid'
    billDate: string
    dueDate: string
    totalAmount: number
    dueAmount: number
}

const loading = ref(true)
const searchVendor = ref<string | null>(null)
const searchStatus = ref<string | null>(null)
const startDate = ref(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().substring(0, 10))
const endDate = ref(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().substring(0, 10))

const bills = ref<BillItem[]>([])

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showMessage = (message: string) => {
    messageContent.value = message
    isMessageDialogVisible.value = true
}

const vendors = ['AWS Services', 'WeWork', 'Mailchimp', 'Google Workspace', 'Cisco Systems']
const statusOptions = ['Draft', 'Open', 'Paid']

const headers = [
    { title: 'Bill No.', key: 'billNumber', sortable: true },
    { title: 'Vendor', key: 'vendorName', sortable: true },
    { title: 'Status', key: 'status' },
    { title: 'Bill Date', key: 'billDate', sortable: true },
    { title: 'Due Date', key: 'dueDate', sortable: true },
    { title: 'Total Amount', key: 'totalAmount', align: 'end' as const },
    { title: 'Due', key: 'dueAmount', align: 'end' as const },
]

const fetchReport = () => {
    loading.value = true

    // MOCK DATA
    setTimeout(() => {
        bills.value = [
            { billNumber: 'BILL-1001', vendorName: 'AWS Services', status: 'Open', billDate: '2026-03-01', dueDate: '2026-03-15', totalAmount: 1200.00, dueAmount: 1200.00 },
            { billNumber: 'BILL-1002', vendorName: 'WeWork', status: 'Paid', billDate: '2026-03-05', dueDate: '2026-03-10', totalAmount: 2500.00, dueAmount: 0.00 },
            { billNumber: 'BILL-1003', vendorName: 'Mailchimp', status: 'Draft', billDate: '2026-03-10', dueDate: '2026-03-25', totalAmount: 45.00, dueAmount: 45.00 },
            { billNumber: 'BILL-1004', vendorName: 'Google Workspace', status: 'Open', billDate: '2026-03-12', dueDate: '2026-03-27', totalAmount: 150.00, dueAmount: 150.00 },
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

const resolveStatusColor = (status: string) => {
    if (status === 'Paid') return 'success'
    if (status === 'Open') return 'info'
    return 'warning'
}

// Filtered items based on search
const filteredBills = computed(() => {
    let result = bills.value
    if (searchVendor.value) {
        result = result.filter(item => item.vendorName === searchVendor.value)
    }
    if (searchStatus.value) {
        result = result.filter(item => item.status === searchStatus.value)
    }
    return result
})

const totalBill = computed(() => filteredBills.value.reduce((sum, item) => sum + item.totalAmount, 0))
const totalPaid = computed(() => filteredBills.value.reduce((sum, item) => sum + (item.totalAmount - item.dueAmount), 0))
const totalDue = computed(() => filteredBills.value.reduce((sum, item) => sum + item.dueAmount, 0))
</script>

<template>
    <div class="print-area">
        <!-- Page Header -->
        <div class="d-print-none d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Bill Summary
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    A summary of all vendor bills.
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
                    <VCol cols="12" md="2">
                        <AppDateTimePicker v-model="startDate" label="Start Date" variant="outlined" hide-details />
                    </VCol>
                    <VCol cols="12" md="2">
                        <AppDateTimePicker v-model="endDate" label="End Date" variant="outlined" hide-details />
                    </VCol>
                    <VCol cols="12" md="3">
                        <VSelect v-model="searchVendor" :items="vendors" label="Select Vendor" variant="outlined"
                            hide-details clearable />
                    </VCol>
                    <VCol cols="12" md="3">
                        <VSelect v-model="searchStatus" :items="statusOptions" label="Select Status" variant="outlined"
                            hide-details clearable />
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

        <VRow class="mb-6 d-print-none" v-if="!loading">
            <VCol cols="12" md="4">
                <VCard class="bg-primary text-white">
                    <VCardText class="pa-6 d-flex justify-space-between align-center">
                        <div>
                            <div class="text-subtitle-1 mb-1 text-white opacity-90">Total Bill</div>
                            <div class="text-h4 font-weight-bold text-white">{{ formatCurrency(totalBill) }}</div>
                        </div>
                        <VIcon icon="tabler-file-invoice" size="48" class="opacity-50" />
                    </VCardText>
                </VCard>
            </VCol>
            <VCol cols="12" md="4">
                <VCard class="bg-success text-white">
                    <VCardText class="pa-6 d-flex justify-space-between align-center">
                        <div>
                            <div class="text-subtitle-1 mb-1 text-white opacity-90">Total Paid</div>
                            <div class="text-h4 font-weight-bold text-white">{{ formatCurrency(totalPaid) }}</div>
                        </div>
                        <VIcon icon="tabler-cash" size="48" class="opacity-50" />
                    </VCardText>
                </VCard>
            </VCol>
            <VCol cols="12" md="4">
                <VCard class="bg-error text-white">
                    <VCardText class="pa-6 d-flex justify-space-between align-center">
                        <div>
                            <div class="text-subtitle-1 mb-1 text-white opacity-90">Total Due</div>
                            <div class="text-h4 font-weight-bold text-white">{{ formatCurrency(totalDue) }}</div>
                        </div>
                        <VIcon icon="tabler-alert-circle" size="48" class="opacity-50" />
                    </VCardText>
                </VCard>
            </VCol>
        </VRow>

        <!-- Print Header -->
        <div class="d-none d-print-block text-center mb-6 mt-4">
            <h2 class="text-h5 font-weight-bold">Accountify Solutions</h2>
            <h3 class="text-h6">Bill Summary</h3>
            <p class="text-medium-emphasis">
                {{ startDate }} to {{ endDate }}
                <span v-if="searchVendor">| Vendor: {{ searchVendor }}</span>
                <span v-if="searchStatus">| Status: {{ searchStatus }}</span>
            </p>
        </div>

        <!-- Data Table -->
        <VCard flat class="border" :class="{ 'd-print-border-none': false }" v-if="!loading">
            <VDataTable :headers="headers" :items="filteredBills" hover items-per-page="-1" hide-default-footer
                class="qbo-table position-relative">
                <template #item.status="{ item }">
                    <VChip :color="resolveStatusColor(item.status)" class="font-weight-bold" size="small">
                        {{ item.status }}
                    </VChip>
                </template>
                <template #item.totalAmount="{ item }">
                    <span class="font-weight-medium">{{ formatCurrency(item.totalAmount) }}</span>
                </template>
                <template #item.dueAmount="{ item }">
                    <span
                        :class="{ 'text-medium-emphasis': item.dueAmount === 0, 'font-weight-bold text-error': item.dueAmount > 0 }">
                        {{ formatCurrency(item.dueAmount) }}
                    </span>
                </template>

                <template #body.append v-if="filteredBills.length > 0">
                    <tr class="bg-surface-variant font-weight-bold">
                        <td colspan="5" class="text-h6 pt-4 pb-4 px-6 text-uppercase text-right">Totals</td>
                        <td class="text-right border-double-bottom pt-4 pb-4 px-4 text-h6">{{ formatCurrency(totalBill)
                            }}</td>
                        <td class="text-right border-double-bottom pt-4 pb-4 px-4 text-error text-h6">{{
                            formatCurrency(totalDue) }}</td>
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
