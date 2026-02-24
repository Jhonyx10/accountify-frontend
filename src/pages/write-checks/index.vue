<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Write Checks',
    },
})

interface WriteCheck {
    id: number
    transaction_date: string
    check_date: string
    check_number: string
    payee: string | null
    amount: number
    bank_account: string
    status: string
    category: string
}

const writeChecks = ref<WriteCheck[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)

const statusOptions = ['All', 'Draft', 'Printed', 'Cleared', 'Voided']

// Table headers
const headers = [
    { title: 'Transaction Date', key: 'transaction_date', sortable: true },
    { title: 'Check Date', key: 'check_date', sortable: true },
    { title: 'Check #', key: 'check_number', sortable: true },
    { title: 'Payee', key: 'payee', sortable: true },
    { title: 'Category', key: 'category', sortable: true },
    { title: 'Amount', key: 'amount', sortable: true, align: 'end' },
    { title: 'Bank Account', key: 'bank_account', sortable: true },
    { title: 'Status', key: 'status', sortable: true },
    { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch checks
const fetchWriteChecks = async () => {
    try {
        loading.value = true
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        let data = [
            {
                id: 1,
                transaction_date: '2024-03-24',
                check_date: '2024-03-25',
                check_number: '10045',
                payee: 'Acme Cloud Hosting',
                amount: 1500.00,
                bank_account: 'Chase Business',
                status: 'Cleared',
                category: 'Split (2 lines)',
            },
            {
                id: 2,
                transaction_date: '2024-03-25',
                check_date: '2024-03-26',
                check_number: '10046',
                payee: 'LexCorp Logistics',
                amount: 850.50,
                bank_account: 'Chase Business',
                status: 'Printed',
                category: 'Cost of Goods',
            },
            {
                id: 3,
                transaction_date: '2024-03-28',
                check_date: '2024-03-29',
                check_number: '10047',
                payee: 'Local Print Shop',
                amount: 120.00,
                bank_account: 'Bank of America',
                status: 'Voided',
                category: 'Marketing',
            }
        ]

        if (selectedStatus.value && selectedStatus.value !== 'All') {
            data = data.filter(c => c.status === selectedStatus.value)
        }

        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(c =>
                c.check_number.toLowerCase().includes(q) ||
                (c.payee && c.payee.toLowerCase().includes(q))
            )
        }

        writeChecks.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching write checks:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchWriteChecks()
})

const handleSearch = () => {
    page.value = 1
    fetchWriteChecks()
}

const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this check record?')) {
        console.log('Delete check:', id)
    }
}

const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
        'Cleared': 'success',
        'Printed': 'primary',
        'Voided': 'error',
        'Draft': 'warning',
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
                    Write Checks
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Issue paper checks and track disbursements directly from your bank accounts
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-plus" to="/write-checks/create">
                Write Check
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" placeholder="Search check number or payee..."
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
            <VDataTable :headers="headers as any" :items="writeChecks" :loading="loading" :items-per-page="itemsPerPage"
                :page="page" :items-length="totalItems" @update:page="page = $event; fetchWriteChecks()"
                @update:items-per-page="itemsPerPage = $event; fetchWriteChecks()">
                <template #item.check_number="{ item }">
                    <RouterLink :to="`/write-checks/${item.id}`"
                        class="text-primary font-weight-medium text-decoration-none">
                        {{ item.check_number }}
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
                    <VBtn icon="tabler-eye" variant="text" size="small" color="info" :to="`/write-checks/${item.id}`" />
                    <VBtn icon="tabler-edit" variant="text" size="small" color="warning"
                        :to="`/write-checks/${item.id}/edit`" />
                    <VBtn icon="tabler-trash" variant="text" size="small" color="error"
                        @click="handleDelete(item.id)" />
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
