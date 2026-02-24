<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Revenues',
    },
})

interface Revenue {
    id: number
    date: string
    amount: number
    account: string
    customer: string
    category: string
    reference: string
}

const revenues = ref<Revenue[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedCategory = ref<string | null>(null)

const categoryOptions = ['All', 'Sales', 'Consulting', 'Subscription', 'Other']

// Table headers
const headers = [
    { title: 'Date', key: 'date', sortable: true },
    { title: 'Amount', key: 'amount', sortable: true, align: 'end' },
    { title: 'Account', key: 'account', sortable: true },
    { title: 'Customer', key: 'customer', sortable: true },
    { title: 'Category', key: 'category', sortable: true },
    { title: 'Reference', key: 'reference', sortable: true },
    { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch revenues
const fetchRevenues = async () => {
    try {
        loading.value = true
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        let data = [
            {
                id: 1,
                date: '2024-03-22',
                amount: 4500.00,
                account: 'Chase Business',
                customer: 'Wayne Enterprises',
                category: 'Consulting',
                reference: 'INV-10022',
            },
            {
                id: 2,
                date: '2024-03-24',
                amount: 1200.00,
                account: 'Bank of America',
                customer: 'Stark Industries',
                category: 'Sales',
                reference: 'INV-10023',
            },
            {
                id: 3,
                date: '2024-03-25',
                amount: 899.00,
                account: 'Stripe Account',
                customer: 'Daily Planet',
                category: 'Subscription',
                reference: 'SUB-44X9',
            }
        ]

        if (selectedCategory.value && selectedCategory.value !== 'All') {
            data = data.filter(r => r.category === selectedCategory.value)
        }

        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(r =>
                r.reference.toLowerCase().includes(q) ||
                r.customer.toLowerCase().includes(q) ||
                r.account.toLowerCase().includes(q)
            )
        }

        revenues.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching revenues:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchRevenues()
})

const handleSearch = () => {
    page.value = 1
    fetchRevenues()
}

const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this revenue record?')) {
        // TODO: Implement delete API call
        console.log('Delete revenue:', id)
    }
}
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Revenues
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Track and manage incoming funds and receipts
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-plus" to="/revenues/create">
                Add Revenue
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" placeholder="Search reference, customer or account..."
                            prepend-inner-icon="tabler-search" clearable @keyup.enter="handleSearch"
                            @click:clear="handleSearch" />
                    </VCol>
                    <VCol cols="12" md="3">
                        <VSelect v-model="selectedCategory" :items="categoryOptions" label="Category"
                            placeholder="All Categories" clearable @update:model-value="handleSearch" />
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
            <VDataTable :headers="headers as any" :items="revenues" :loading="loading" :items-per-page="itemsPerPage"
                :page="page" :items-length="totalItems" @update:page="page = $event; fetchRevenues()"
                @update:items-per-page="itemsPerPage = $event; fetchRevenues()">
                <template #item.reference="{ item }">
                    <RouterLink :to="`/revenues/${item.id}`"
                        class="text-primary font-weight-medium text-decoration-none">
                        {{ item.reference }}
                    </RouterLink>
                </template>

                <template #item.amount="{ item }">
                    <strong class="text-success">+₱{{ item.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 })
                        }}</strong>
                </template>

                <template #item.category="{ item }">
                    <VChip size="small" variant="tonal" color="info">
                        {{ item.category }}
                    </VChip>
                </template>

                <template #item.actions="{ item }">
                    <VBtn icon="tabler-eye" variant="text" size="small" color="info" :to="`/revenues/${item.id}`" />
                    <VBtn icon="tabler-edit" variant="text" size="small" color="warning"
                        :to="`/revenues/${item.id}/edit`" />
                    <VBtn icon="tabler-trash" variant="text" size="small" color="error"
                        @click="handleDelete(item.id)" />
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
