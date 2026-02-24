<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Transfers',
    },
})

interface Transfer {
    id: number
    date: string
    reference: string
    from_account: string
    to_account: string
    amount: number
    status: string // e.g., 'Completed', 'Pending', 'Failed'
}

const transfers = ref<Transfer[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)

const statusOptions = ['All', 'Completed', 'Pending', 'Failed']

// Table headers
const headers = [
    { title: 'Date', key: 'date', sortable: true },
    { title: 'Reference', key: 'reference', sortable: true },
    { title: 'From Account', key: 'from_account', sortable: true },
    { title: 'To Account', key: 'to_account', sortable: true },
    { title: 'Amount', key: 'amount', sortable: true, align: 'end' },
    { title: 'Status', key: 'status', sortable: true },
    { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch transfers
const fetchTransfers = async () => {
    try {
        loading.value = true
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        let data = [
            {
                id: 1,
                date: '2024-03-22',
                reference: 'TRF-10022',
                from_account: 'Stripe Account',
                to_account: 'Chase Business',
                amount: 5200.00,
                status: 'Completed',
            },
            {
                id: 2,
                date: '2024-03-24',
                reference: 'TRF-10023',
                from_account: 'Chase Business',
                to_account: 'Bank of America',
                amount: 1500.00,
                status: 'Pending',
            },
            {
                id: 3,
                date: '2024-03-25',
                reference: 'TRF-10024',
                from_account: 'Chase Business',
                to_account: 'Stripe Account',
                amount: 250.00,
                status: 'Failed',
            }
        ]

        if (selectedStatus.value && selectedStatus.value !== 'All') {
            data = data.filter(t => t.status === selectedStatus.value)
        }

        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(t =>
                t.reference.toLowerCase().includes(q) ||
                t.from_account.toLowerCase().includes(q) ||
                t.to_account.toLowerCase().includes(q)
            )
        }

        transfers.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching transfers:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchTransfers()
})

const handleSearch = () => {
    page.value = 1
    fetchTransfers()
}

const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this transfer record?')) {
        // TODO: Implement delete API call
        console.log('Delete transfer:', id)
    }
}

const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
        'Completed': 'success',
        'Pending': 'warning',
        'Failed': 'error'
    }
    return map[status] || 'primary'
}
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Transfers
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Log and monitor internal funds movement
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-arrows-left-right" to="/transfers/create">
                New Transfer
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" placeholder="Search reference or accounts..."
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
            <VDataTable :headers="headers as any" :items="transfers" :loading="loading" :items-per-page="itemsPerPage"
                :page="page" :items-length="totalItems" @update:page="page = $event; fetchTransfers()"
                @update:items-per-page="itemsPerPage = $event; fetchTransfers()">
                <template #item.reference="{ item }">
                    <RouterLink :to="`/transfers/${item.id}`"
                        class="text-primary font-weight-medium text-decoration-none">
                        {{ item.reference }}
                    </RouterLink>
                </template>

                <template #item.amount="{ item }">
                    <strong>₱{{ item.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</strong>
                </template>

                <template #item.status="{ item }">
                    <VChip :color="getStatusColor(item.status)" size="small" class="text-uppercase">
                        {{ item.status }}
                    </VChip>
                </template>

                <template #item.actions="{ item }">
                    <VBtn icon="tabler-eye" variant="text" size="small" color="info" :to="`/transfers/${item.id}`" />
                    <VBtn icon="tabler-edit" variant="text" size="small" color="warning"
                        :to="`/transfers/${item.id}/edit`" />
                    <VBtn icon="tabler-trash" variant="text" size="small" color="error"
                        @click="handleDelete(item.id)" />
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
