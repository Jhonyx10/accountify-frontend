<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Debit Notes',
    },
})

interface DebitNote {
    id: number
    date: string
    reference: string
    vendor: string
    amount: number
    status: string
    description: string
}

const debitNotes = ref<DebitNote[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)

const statusOptions = ['All', 'Draft', 'Sent', 'Applied']

// Table headers
const headers = [
    { title: 'Date', key: 'date', sortable: true },
    { title: 'Number', key: 'reference', sortable: true },
    { title: 'Vendor', key: 'vendor', sortable: true },
    { title: 'Amount', key: 'amount', sortable: true, align: 'end' },
    { title: 'Status', key: 'status', sortable: true },
    { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch data
const fetchDebitNotes = async () => {
    try {
        loading.value = true
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        let data = [
            {
                id: 1,
                date: '2024-03-24',
                reference: 'DN-0001',
                vendor: 'Acme Cloud Hosting',
                amount: 150.00,
                status: 'Applied',
                description: 'SLA downtime compensation',
            },
            {
                id: 2,
                date: '2024-03-26',
                reference: 'DN-0002',
                vendor: 'LexCorp Logistics',
                amount: 75.00,
                status: 'Sent',
                description: 'Damaged goods in transit adjustment',
            }
        ]

        if (selectedStatus.value && selectedStatus.value !== 'All') {
            data = data.filter(d => d.status === selectedStatus.value)
        }

        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(d =>
                d.reference.toLowerCase().includes(q) ||
                d.vendor.toLowerCase().includes(q)
            )
        }

        debitNotes.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching debit notes:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchDebitNotes()
})

const handleSearch = () => {
    page.value = 1
    fetchDebitNotes()
}

const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this debit note?')) {
        console.log('Delete debit note:', id)
    }
}

const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
        'Applied': 'success',
        'Sent': 'primary',
        'Draft': 'warning'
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
                    Debit Notes
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Manage notes issued to vendors to reduce payable obligations
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-plus" to="/debit-notes/create">
                Create Debit Note
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" placeholder="Search reference or vendor..."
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
            <VDataTable :headers="headers as any" :items="debitNotes" :loading="loading" :items-per-page="itemsPerPage"
                :page="page" :items-length="totalItems" @update:page="page = $event; fetchDebitNotes()"
                @update:items-per-page="itemsPerPage = $event; fetchDebitNotes()">
                <template #item.reference="{ item }">
                    <RouterLink :to="`/debit-notes/${item.id}`"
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
                    <VBtn icon="tabler-eye" variant="text" size="small" color="info" :to="`/debit-notes/${item.id}`" />
                    <VBtn icon="tabler-edit" variant="text" size="small" color="warning"
                        :to="`/debit-notes/${item.id}/edit`" />
                    <VBtn icon="tabler-trash" variant="text" size="small" color="error"
                        @click="handleDelete(item.id)" />
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
