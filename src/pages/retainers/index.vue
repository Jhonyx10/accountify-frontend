<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Retainers',
    },
})

interface Retainer {
    id: number
    retainer_id: string
    customer_name: string
    issue_date: string
    amount: number
    status: string // e.g., 'Draft', 'Sent', 'Accepted', 'Declined'
}

const retainers = ref<Retainer[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)

const statusOptions = ['All', 'Draft', 'Sent', 'Accepted', 'Declined']

// Table headers
const headers = [
    { title: 'Retainer', key: 'retainer_id', sortable: true },
    { title: 'Customer', key: 'customer_name', sortable: true },
    { title: 'Date', key: 'issue_date', sortable: true },
    { title: 'Amount', key: 'amount', sortable: true },
    { title: 'Status', key: 'status', sortable: true },
    { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch retainers
const fetchRetainers = async () => {
    try {
        loading.value = true
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        let data = [
            {
                id: 1,
                retainer_id: '#RET00001',
                customer_name: 'John Doe',
                issue_date: '2024-03-01',
                amount: 5000.00,
                status: 'Accepted',
            },
            {
                id: 2,
                retainer_id: '#RET00002',
                customer_name: 'Tech Hardware Co',
                issue_date: '2024-03-05',
                amount: 2500.00,
                status: 'Sent',
            },
            {
                id: 3,
                retainer_id: '#RET00003',
                customer_name: 'ABC Supplies',
                issue_date: '2024-03-10',
                amount: 1500.00,
                status: 'Draft',
            }
        ]

        if (selectedStatus.value && selectedStatus.value !== 'All') {
            data = data.filter(r => r.status === selectedStatus.value)
        }

        retainers.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching retainers:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchRetainers()
})

const handleSearch = () => {
    page.value = 1
    fetchRetainers()
}

const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this retainer?')) {
        // TODO: Implement delete API call
        console.log('Delete retainer:', id)
    }
}

const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
        'Draft': 'secondary',
        'Sent': 'info',
        'Accepted': 'success',
        'Declined': 'error'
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
                    Retainers
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Manage advance payments and retainer agreements
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-plus" to="/retainers/create">
                Create Retainer
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" placeholder="Search retainers..."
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
            <VDataTable :headers="headers" :items="retainers" :loading="loading" :items-per-page="itemsPerPage"
                :page="page" :items-length="totalItems" @update:page="page = $event; fetchRetainers()"
                @update:items-per-page="itemsPerPage = $event; fetchRetainers()">
                <template #item.retainer_id="{ item }">
                    <RouterLink :to="`/retainers/${item.id}`"
                        class="text-primary font-weight-medium text-decoration-none">
                        {{ item.retainer_id }}
                    </RouterLink>
                </template>

                <template #item.amount="{ item }">
                    ₱{{ item.amount.toFixed(2) }}
                </template>

                <template #item.status="{ item }">
                    <VChip :color="getStatusColor(item.status)" size="small" class="text-uppercase">
                        {{ item.status }}
                    </VChip>
                </template>

                <template #item.actions="{ item }">
                    <VBtn icon="tabler-eye" variant="text" size="small" color="info" :to="`/retainers/${item.id}`" />
                    <VBtn icon="tabler-edit" variant="text" size="small" color="warning"
                        :to="`/retainers/${item.id}/edit`" />
                    <VBtn icon="tabler-trash" variant="text" size="small" color="error"
                        @click="handleDelete(item.id)" />
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
