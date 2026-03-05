<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Bill Summary',
    },
})

interface BillSummary {
    billNumber: string
    vendorName: string
    billDate: string
    dueDate: string
    amount: number
    status: string
}

const loading = ref(true)
const bills = ref<BillSummary[]>([])
const search = ref('')
const selectedStatus = ref<string | null>(null)

const statusOptions = ['All', 'Draft', 'Sent', 'Paid', 'Overdue']

const headers = [
    { title: 'Bill Number', key: 'billNumber', sortable: true },
    { title: 'Vendor', key: 'vendorName', sortable: true },
    { title: 'Bill Date', key: 'billDate', sortable: true },
    { title: 'Due Date', key: 'dueDate', sortable: true },
    { title: 'Amount', key: 'amount', align: 'end' as const },
    { title: 'Status', key: 'status', align: 'center' as const },
]

const fetchReport = () => {
    loading.value = true

    // MOCK DATA
    setTimeout(() => {
        let data: BillSummary[] = [
            { billNumber: 'BILL-26-001', vendorName: 'OfficeMax', billDate: '2026-03-01', dueDate: '2026-03-15', amount: 450.00, status: 'Paid' },
            { billNumber: 'BILL-26-002', vendorName: 'AWS Services', billDate: '2026-03-05', dueDate: '2026-03-20', amount: 1200.00, status: 'Sent' },
            { billNumber: 'BILL-26-003', vendorName: 'WeWork', billDate: '2026-03-01', dueDate: '2026-03-05', amount: 2500.00, status: 'Overdue' },
            { billNumber: 'BILL-26-004', vendorName: 'Google Workspace', billDate: '2026-03-10', dueDate: '2026-03-25', amount: 150.00, status: 'Draft' },
        ]

        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(b =>
                b.billNumber.toLowerCase().includes(q) ||
                b.vendorName.toLowerCase().includes(q)
            )
        }

        if (selectedStatus.value && selectedStatus.value !== 'All') {
            data = data.filter(b => b.status === selectedStatus.value)
        }

        bills.value = data
        loading.value = false
    }, 600)
}

onMounted(() => {
    fetchReport()
})

const printReport = () => {
    window.print()
}

const getStatusColor = (status: string) => {
    if (status === 'Paid') return 'success'
    if (status === 'Draft') return 'secondary'
    if (status === 'Overdue') return 'error'
    return 'warning' // Sent (Waiting for us to pay)
}
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Bill Summary
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    A summary of all bills received from vendors.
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
                        <VTextField v-model="search" label="Search Bills (Number, Vendor)" variant="outlined"
                            hide-details prepend-inner-icon="tabler-search" clearable />
                    </VCol>
                    <VCol cols="12" md="3">
                        <VSelect v-model="selectedStatus" :items="statusOptions" label="Status" variant="outlined"
                            hide-details />
                    </VCol>
                    <VCol cols="12" md="2">
                        <VBtn color="primary" block @click="fetchReport" height="40">
                            Search
                        </VBtn>
                    </VCol>
                </VRow>
            </VCardText>
        </VCard>

        <!-- Data Table -->
        <VCard>
            <VDataTable :headers="headers" :items="bills" :loading="loading" hover>
                <template #item.billNumber="{ item }">
                    <span class="font-weight-bold text-primary">{{ item.billNumber }}</span>
                </template>
                <template #item.vendorName="{ item }">
                    <span class="font-weight-medium">{{ item.vendorName }}</span>
                </template>
                <template #item.amount="{ item }">
                    ${{ item.amount.toFixed(2) }}
                </template>
                <template #item.status="{ item }">
                    <VChip :color="getStatusColor(item.status)" size="small">
                        {{ item.status }}
                    </VChip>
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
