<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Bills',
    },
})

interface Bill {
    id: number
    bill_number: string
    vendor: string
    bill_date: string
    due_date: string
    amount: number
    status: string
}

const bills = ref<Bill[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)

const statusOptions = ['All', 'Draft', 'Open', 'Partially Paid', 'Paid', 'Overdue', 'Cancelled']

// Table headers
const headers = [
    { title: 'Bill Number', key: 'bill_number', sortable: true },
    { title: 'Vendor', key: 'vendor', sortable: true },
    { title: 'Billed Date', key: 'bill_date', sortable: true },
    { title: 'Due Date', key: 'due_date', sortable: true },
    { title: 'Status', key: 'status', sortable: true },
    { title: 'Amount', key: 'amount', sortable: true, align: 'end' },
    { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch bills
const fetchBills = async () => {
    try {
        loading.value = true
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        let data = [
            {
                id: 1,
                bill_number: 'BILL-0042',
                vendor: 'Acme Cloud Hosting',
                bill_date: '2024-03-01',
                due_date: '2024-03-31',
                amount: 3450.00,
                status: 'Open',
            },
            {
                id: 2,
                bill_number: 'BILL-0043',
                vendor: 'LexCorp Logistics',
                bill_date: '2024-02-15',
                due_date: '2024-03-15',
                amount: 8200.50,
                status: 'Overdue',
            },
            {
                id: 3,
                bill_number: 'BILL-0044',
                vendor: 'Central City Supplies',
                bill_date: '2024-03-20',
                due_date: '2024-04-20',
                amount: 540.00,
                status: 'Draft',
            }
        ]

        if (selectedStatus.value && selectedStatus.value !== 'All') {
            data = data.filter(b => b.status === selectedStatus.value)
        }

        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(b =>
                b.bill_number.toLowerCase().includes(q) ||
                b.vendor.toLowerCase().includes(q)
            )
        }

        bills.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching bills:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchBills()
})

const handleSearch = () => {
    page.value = 1
    fetchBills()
}

const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this bill?')) {
        // TODO: Implement delete API call
        console.log('Delete bill:', id)
    }
}

const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
        'Paid': 'success',
        'Open': 'info',
        'Partially Paid': 'primary',
        'Draft': 'secondary',
        'Overdue': 'error',
        'Cancelled': 'warning'
    }
    return map[status] || 'secondary'
}
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Bills
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Track outstanding payables, vendor invoices, and expenses
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-plus" to="/bills/create">
                Create Bill
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" placeholder="Search bill number or vendor..."
                            prepend-inner-icon="tabler-search" clearable @keyup.enter="handleSearch"
                            @click:clear="handleSearch" />
                    </VCol>
                    <VCol cols="12" md="3">
                        <VSelect v-model="selectedStatus" :items="statusOptions" label="Status"
                            placeholder="All Statuses" clearable @update:model-value="handleSearch" />
                    </VCol>
                    <VCol cols="12" md="2">
                        <VBtn color="primary" block @click="handleSearch" class="mt-1">
                            Search
                        </VBtn>
                    </VCol>
                </VRow>
            </VCardText>
        </VCard>

        <!-- Data Table -->
        <VCard>
            <VDataTable :headers="headers as any" :items="bills" :loading="loading" :items-per-page="itemsPerPage"
                :page="page" :items-length="totalItems" @update:page="page = $event; fetchBills()"
                @update:items-per-page="itemsPerPage = $event; fetchBills()">
                <template #item.bill_number="{ item }">
                    <RouterLink :to="`/bills/${item.id}`" class="text-primary font-weight-medium text-decoration-none">
                        {{ item.bill_number }}
                    </RouterLink>
                </template>

                <template #item.amount="{ item }">
                    <strong>₱{{ item.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</strong>
                </template>

                <template #item.due_date="{ item }">
                    <span :class="{ 'text-error font-weight-bold': item.status === 'Overdue' }">
                        {{ item.due_date }}
                    </span>
                </template>

                <template #item.status="{ item }">
                    <VChip :color="getStatusColor(item.status)" size="small" class="text-uppercase">
                        {{ item.status }}
                    </VChip>
                </template>

                <template #item.actions="{ item }">
                    <VBtn icon="tabler-eye" variant="text" size="small" color="info" :to="`/bills/${item.id}`" />
                    <VBtn icon="tabler-edit" variant="text" size="small" color="warning"
                        :to="`/bills/${item.id}/edit`" />
                    <VBtn icon="tabler-trash" variant="text" size="small" color="error"
                        @click="handleDelete(item.id)" />
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
