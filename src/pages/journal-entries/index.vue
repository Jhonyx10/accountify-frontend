<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Journal Entries',
    },
})

interface JournalEntry {
    id: number
    journal_id: string
    date: string
    reference: string | null
    description: string | null
    amount: number
}

const journalEntries = ref<JournalEntry[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)

const headers = [
    { title: 'Journal ID', key: 'journal_id', sortable: true },
    { title: 'Date', key: 'date', sortable: true },
    { title: 'Reference', key: 'reference', sortable: true },
    { title: 'Description', key: 'description', sortable: true },
    { title: 'Amount', key: 'amount', sortable: true, align: 'end' },
    { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch items
const fetchJournals = async () => {
    try {
        loading.value = true
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        let data = [
            {
                id: 1,
                journal_id: 'JE-0001',
                date: '2024-03-22',
                reference: 'Initial Investment',
                description: 'Record initial owner investment into business checking',
                amount: 10000.00,
            },
            {
                id: 2,
                journal_id: 'JE-0002',
                date: '2024-03-25',
                reference: 'Depreciation Q1',
                description: 'Record quarterly depreciation for office equipment',
                amount: 450.00,
            },
            {
                id: 3,
                journal_id: 'JE-0003',
                date: '2024-03-28',
                reference: 'Accrued Wages',
                description: 'Accrue wages for end of month payroll',
                amount: 3200.00,
            }
        ]

        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(j =>
                j.journal_id.toLowerCase().includes(q) ||
                (j.reference && j.reference.toLowerCase().includes(q)) ||
                (j.description && j.description.toLowerCase().includes(q))
            )
        }

        journalEntries.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching journal entries:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchJournals()
})

const handleSearch = () => {
    page.value = 1
    fetchJournals()
}

const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this journal entry? This will reverse its effect on the ledger.')) {
        console.log('Delete journal:', id)
    }
}
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Journal Entries
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Create and maintain manual double-entry accounting records.
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-plus" to="/journal-entries/create">
                New Journal Entry
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="6">
                        <VTextField v-model="search" placeholder="Search by Journal ID, Reference or Description..."
                            prepend-inner-icon="tabler-search" clearable @keyup.enter="handleSearch"
                            @click:clear="handleSearch" />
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
            <VDataTable :headers="headers as any" :items="journalEntries" :loading="loading"
                :items-per-page="itemsPerPage" :page="page" :items-length="totalItems"
                @update:page="page = $event; fetchJournals()"
                @update:items-per-page="itemsPerPage = $event; fetchJournals()">

                <template #item.journal_id="{ item }">
                    <RouterLink :to="`/journal-entries/${item.id}`"
                        class="text-primary font-weight-medium text-decoration-none">
                        {{ item.journal_id }}
                    </RouterLink>
                </template>

                <template #item.reference="{ item }">
                    <span class="text-truncate d-inline-block" style="max-width: 200px;">
                        {{ item.reference || '—' }}
                    </span>
                </template>

                <template #item.description="{ item }">
                    <span class="text-medium-emphasis text-truncate d-inline-block" style="max-width: 300px;">
                        {{ item.description || '—' }}
                    </span>
                </template>

                <template #item.amount="{ item }">
                    <strong>₱{{ item.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</strong>
                </template>

                <template #item.actions="{ item }">
                    <VBtn icon="tabler-eye" variant="text" size="small" color="info"
                        :to="`/journal-entries/${item.id}`" />
                    <VBtn icon="tabler-edit" variant="text" size="small" color="warning"
                        :to="`/journal-entries/${item.id}/edit`" />
                    <VBtn icon="tabler-trash" variant="text" size="small" color="error"
                        @click="handleDelete(item.id)" />
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
