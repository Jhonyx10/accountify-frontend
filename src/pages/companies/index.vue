<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Companies',
    },
})

interface Company {
    id: number
    name: string
    email: string
    contact: string
    status: string // e.g., 'Active', 'Inactive', 'Suspended'
    created_at: string
}

const companies = ref<Company[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)

const statusOptions = ['All', 'Active', 'Inactive', 'Suspended']

// Table headers
const headers = [
    { title: 'Company Name', key: 'name', sortable: true },
    { title: 'Email', key: 'email', sortable: true },
    { title: 'Contact', key: 'contact', sortable: true },
    { title: 'Status', key: 'status', sortable: true },
    { title: 'Joined Date', key: 'created_at', sortable: true },
    { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch companies
const fetchCompanies = async () => {
    try {
        loading.value = true
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        let data = [
            {
                id: 1,
                name: 'Acme Corporation',
                email: 'info@acmecorp.com',
                contact: '+1 555-0199',
                status: 'Active',
                created_at: '2023-11-15',
            },
            {
                id: 2,
                name: 'Stark Industries',
                email: 'contact@stark.com',
                contact: '+1 555-0200',
                status: 'Active',
                created_at: '2024-01-10',
            },
            {
                id: 3,
                name: 'Globex Corp',
                email: 'hello@globex.com',
                contact: '+1 555-0300',
                status: 'Suspended',
                created_at: '2023-08-22',
            }
        ]

        if (selectedStatus.value && selectedStatus.value !== 'All') {
            data = data.filter(c => c.status === selectedStatus.value)
        }

        companies.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching companies:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchCompanies()
})

const handleSearch = () => {
    page.value = 1
    fetchCompanies()
}

const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this company? This action cannot be undone.')) {
        // TODO: Implement delete API call
        console.log('Delete company:', id)
    }
}

const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
        'Active': 'success',
        'Inactive': 'warning',
        'Suspended': 'error'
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
                    Companies
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Manage system tenants and corporate profiles
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-plus" to="/companies/create">
                Add Company
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" placeholder="Search companies by name or email..."
                            prepend-inner-icon="tabler-search" clearable @keyup.enter="handleSearch"
                            @click:clear="handleSearch" />
                    </VCol>
                    <VCol cols="12" md="3">
                        <VSelect v-model="selectedStatus" :items="statusOptions" label="Account Status"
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
            <VDataTable :headers="headers" :items="companies" :loading="loading" :items-per-page="itemsPerPage"
                :page="page" :items-length="totalItems" @update:page="page = $event; fetchCompanies()"
                @update:items-per-page="itemsPerPage = $event; fetchCompanies()">
                <template #item.name="{ item }">
                    <RouterLink :to="`/companies/${item.id}`"
                        class="text-primary font-weight-medium text-decoration-none d-flex align-center gap-2">
                        <VAvatar size="32" color="primary" variant="tonal" class="rounded">
                            <span class="text-xs">{{ item.name.charAt(0) }}</span>
                        </VAvatar>
                        {{ item.name }}
                    </RouterLink>
                </template>

                <template #item.status="{ item }">
                    <VChip :color="getStatusColor(item.status)" size="small" class="text-uppercase">
                        {{ item.status }}
                    </VChip>
                </template>

                <template #item.actions="{ item }">
                    <VBtn icon="tabler-eye" variant="text" size="small" color="info" :to="`/companies/${item.id}`" />
                    <VBtn icon="tabler-edit" variant="text" size="small" color="warning"
                        :to="`/companies/${item.id}/edit`" />
                    <VBtn icon="tabler-trash" variant="text" size="small" color="error"
                        @click="handleDelete(item.id)" />
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
