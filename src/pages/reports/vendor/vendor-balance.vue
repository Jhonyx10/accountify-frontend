<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
    meta: {
        title: 'Vendor Balance Summary',
    },
})

interface VendorBalanceItem {
    vendorName: string
    balance: number
}

const loading = ref(true)
const searchVendor = ref('')
const startDate = ref(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().substring(0, 10))
const endDate = ref(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().substring(0, 10))

const balances = ref<VendorBalanceItem[]>([])

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showMessage = (message: string) => {
    messageContent.value = message
    isMessageDialogVisible.value = true
}

const headers = [
    { title: 'Vendor', key: 'vendorName', sortable: true },
    { title: 'Total Balance', key: 'balance', align: 'end' as const },
]

const fetchReport = () => {
    loading.value = true

    // MOCK DATA
    setTimeout(() => {
        balances.value = [
            { vendorName: 'AWS Services', balance: 1200.00 },
            { vendorName: 'Cisco Systems', balance: 0.00 },
            { vendorName: 'Google Workspace', balance: 150.00 },
            { vendorName: 'Mailchimp', balance: 45.00 },
            { vendorName: 'WeWork', balance: 2500.00 },
            { vendorName: 'Zoom Video Communications', balance: 0.00 },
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
const filteredBalances = computed(() => {
    if (!searchVendor.value) return balances.value
    return balances.value.filter(item => item.vendorName.toLowerCase().includes(searchVendor.value.toLowerCase()))
})

const totalBalance = computed(() => filteredBalances.value.reduce((sum, item) => sum + item.balance, 0))
</script>

<template>
    <div class="print-area">
        <!-- Page Header -->
        <div class="d-print-none d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Vendor Balance Summary
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Outstanding balances owed to each vendor.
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

        <VRow class="mb-6 d-print-none" v-if="!loading">
            <VCol cols="12" md="4">
                <VCard class="bg-error text-white">
                    <VCardText class="pa-6 d-flex justify-space-between align-center">
                        <div>
                            <div class="text-subtitle-1 mb-1 text-white opacity-90">Total Outstanding</div>
                            <div class="text-h4 font-weight-bold text-white">{{ formatCurrency(totalBalance) }}</div>
                        </div>
                        <VIcon icon="tabler-building-store" size="48" class="opacity-50" />
                    </VCardText>
                </VCard>
            </VCol>
        </VRow>

        <!-- Print Header -->
        <div class="d-none d-print-block text-center mb-6 mt-4">
            <h2 class="text-h5 font-weight-bold">Accountify Solutions</h2>
            <h3 class="text-h6">Vendor Balance Summary</h3>
            <p class="text-medium-emphasis">{{ startDate }} to {{ endDate }}</p>
        </div>

        <!-- Data Table -->
        <VCard flat class="border" :class="{ 'd-print-border-none': false }" v-if="!loading">
            <VDataTable :headers="headers" :items="filteredBalances" hover items-per-page="-1" hide-default-footer
                class="qbo-table position-relative">
                <template #item.balance="{ item }">
                    <span
                        :class="{ 'text-medium-emphasis': item.balance === 0, 'font-weight-bold text-error': item.balance > 0 }">
                        {{ formatCurrency(item.balance) }}
                    </span>
                </template>

                <template #body.append v-if="filteredBalances.length > 0">
                    <tr class="bg-error-lighten-4 font-weight-bold">
                        <td class="text-h6 pt-4 pb-4 px-6 text-uppercase">Total</td>
                        <td class="text-right border-double-bottom pt-4 pb-4 px-4 text-error text-h6">{{
                            formatCurrency(totalBalance) }}</td>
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
