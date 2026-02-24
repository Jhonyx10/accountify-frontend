<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Budget Planner',
    },
})

interface Budget {
    id: number
    name: string
    period: string
    from: string | null
    to: string | null
    created_at: string
}

const budgets = ref<Budget[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedPeriod = ref<string | null>(null)

const periods = ['monthly', 'quarterly', 'half-yearly', 'yearly']

const headers = [
    { title: 'Budget Name', key: 'name', sortable: true },
    { title: 'Period', key: 'period', sortable: true },
    { title: 'Year / From', key: 'from', sortable: true },
    { title: 'Created', key: 'created_at', sortable: true },
    { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch items
const fetchBudgets = async () => {
    try {
        loading.value = true
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        let data = [
            {
                id: 1,
                name: 'FY 2024 Operating Budget',
                period: 'yearly',
                from: '2024',
                to: null,
                created_at: '2024-01-10T08:30:00Z',
            },
            {
                id: 2,
                name: 'Q1 Marketing Push',
                period: 'quarterly',
                from: '2024-01',
                to: '2024-03',
                created_at: '2024-01-15T10:15:00Z',
            },
            {
                id: 3,
                name: 'Monthly Office Supplies',
                period: 'monthly',
                from: '2024-03',
                to: null,
                created_at: '2024-02-28T14:45:00Z',
            }
        ]

        if (selectedPeriod.value && selectedPeriod.value !== 'All') {
            data = data.filter(b => b.period === selectedPeriod.value)
        }

        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(b =>
                b.name.toLowerCase().includes(q) ||
                (b.from && b.from.toLowerCase().includes(q))
            )
        }

        budgets.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching budgets:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchBudgets()
})

const handleSearch = () => {
    page.value = 1
    fetchBudgets()
}

const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this budget plan?')) {
        console.log('Delete budget:', id)
    }
}

const getPeriodColor = (period: string) => {
    const map: Record<string, string> = {
        'monthly': 'info',
        'quarterly': 'warning',
        'half-yearly': 'secondary',
        'yearly': 'primary',
    }
    return map[period] || 'secondary'
}

</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Budget Planner
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Plan and forecast income and expenses over various periods.
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-plus" to="/budgets/create">
                Create Budget
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" placeholder="Search budget name..."
                            prepend-inner-icon="tabler-search" clearable @keyup.enter="handleSearch"
                            @click:clear="handleSearch" />
                    </VCol>
                    <VCol cols="12" md="3">
                        <VSelect v-model="selectedPeriod" :items="['All', ...periods]" label="Period"
                            placeholder="All Periods" clearable @update:model-value="handleSearch" />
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
            <VDataTable :headers="headers as any" :items="budgets" :loading="loading" :items-per-page="itemsPerPage"
                :page="page" :items-length="totalItems" @update:page="page = $event; fetchBudgets()"
                @update:items-per-page="itemsPerPage = $event; fetchBudgets()">

                <template #item.name="{ item }">
                    <RouterLink :to="`/budgets/${item.id}`"
                        class="text-primary font-weight-medium text-decoration-none">
                        {{ item.name }}
                    </RouterLink>
                </template>

                <template #item.period="{ item }">
                    <VChip :color="getPeriodColor(item.period)" size="small" class="text-capitalize" variant="tonal">
                        {{ item.period }}
                    </VChip>
                </template>

                <template #item.from="{ item }">
                    <span class="text-medium-emphasis">
                        {{ item.from || '—' }} <span v-if="item.to">to {{ item.to }}</span>
                    </span>
                </template>

                <template #item.created_at="{ item }">
                    <span class="text-medium-emphasis">{{ new Date(item.created_at).toLocaleDateString() }}</span>
                </template>

                <template #item.actions="{ item }">
                    <VBtn icon="tabler-eye" variant="text" size="small" color="info" :to="`/budgets/${item.id}`" />
                    <VBtn icon="tabler-edit" variant="text" size="small" color="warning"
                        :to="`/budgets/${item.id}/edit`" />
                    <VBtn icon="tabler-trash" variant="text" size="small" color="error"
                        @click="handleDelete(item.id)" />
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
