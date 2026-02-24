<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Contracts',
    },
})

interface Contract {
    id: number
    subject: string
    customer_name: string
    type_name: string
    value: number
    start_date: string
    end_date: string
    edit_status: string // pending, accepted, declined
}

const contracts = ref<Contract[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)

const statusOptions = [
    { title: 'Pending', value: 'pending' },
    { title: 'Accepted', value: 'accepted' },
    { title: 'Declined', value: 'declined' },
]

const headers = [
    { title: 'Subject', key: 'subject', sortable: true },
    { title: 'Customer', key: 'customer_name', sortable: true },
    { title: 'Type', key: 'type_name', sortable: true },
    { title: 'Value', key: 'value', sortable: true },
    { title: 'Duration', key: 'duration', sortable: false },
    { title: 'Status', key: 'edit_status', sortable: true },
    { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch items
const fetchContracts = async () => {
    try {
        loading.value = true
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        let data = [
            {
                id: 1,
                subject: 'Annual Maintenance Contract 2024',
                customer_name: 'Acme Corp',
                type_name: 'Maintenance',
                value: 12000.00,
                start_date: '2024-01-01',
                end_date: '2024-12-31',
                edit_status: 'accepted',
            },
            {
                id: 2,
                subject: 'Website Redesign Phase 1',
                customer_name: 'TechNova',
                type_name: 'Development',
                value: 8500.00,
                start_date: '2024-03-15',
                end_date: '2024-05-15',
                edit_status: 'pending',
            },
            {
                id: 3,
                subject: 'Consulting Retainer Q2',
                customer_name: 'Global Industries',
                type_name: 'Consulting',
                value: 15000.00,
                start_date: '2024-04-01',
                end_date: '2024-06-30',
                edit_status: 'declined',
            }
        ]

        if (selectedStatus.value) {
            data = data.filter(c => c.edit_status === selectedStatus.value)
        }

        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(c =>
                c.subject.toLowerCase().includes(q) ||
                c.customer_name.toLowerCase().includes(q)
            )
        }

        contracts.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching contracts:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchContracts()
})

const handleSearch = () => {
    page.value = 1
    fetchContracts()
}

const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this contract?')) {
        console.log('Delete contract:', id)
    }
}

const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
        'pending': 'warning',
        'accepted': 'success',
        'declined': 'error',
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
                    Contracts
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Manage service agreements and customer contracts.
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-plus" to="/contracts/create">
                Create Contract
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" placeholder="Search subject or customer..."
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
            <VDataTable :headers="headers as any" :items="contracts" :loading="loading" :items-per-page="itemsPerPage"
                :page="page" :items-length="totalItems" @update:page="page = $event; fetchContracts()"
                @update:items-per-page="itemsPerPage = $event; fetchContracts()">

                <template #item.subject="{ item }">
                    <div class="d-flex flex-column">
                        <RouterLink :to="`/contracts/${item.id}`"
                            class="text-primary font-weight-medium text-decoration-none">
                            {{ item.subject }}
                        </RouterLink>
                    </div>
                </template>

                <template #item.customer_name="{ item }">
                    <div class="font-weight-medium">{{ item.customer_name }}</div>
                </template>

                <template #item.value="{ item }">
                    <span class="font-weight-medium">₱{{ Number(item.value).toLocaleString('en-PH', {
                        minimumFractionDigits: 2 }) }}</span>
                </template>

                <template #item.duration="{ item }">
                    <span class="text-body-2">{{ item.start_date }} <span class="text-medium-emphasis mx-1">to</span> {{
                        item.end_date }}</span>
                </template>

                <template #item.edit_status="{ item }">
                    <VChip :color="getStatusColor(item.edit_status)" size="small"
                        class="text-capitalize font-weight-bold">
                        {{ item.edit_status }}
                    </VChip>
                </template>

                <template #item.actions="{ item }">
                    <VBtn icon="tabler-eye" variant="text" size="small" color="info" :to="`/contracts/${item.id}`" />
                    <VBtn icon="tabler-edit" variant="text" size="small" color="warning"
                        :to="`/contracts/${item.id}/edit`" />
                    <VBtn icon="tabler-trash" variant="text" size="small" color="error"
                        @click="handleDelete(item.id)" />
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
