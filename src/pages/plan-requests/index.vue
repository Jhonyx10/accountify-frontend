<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Plan Requests',
    },
})

interface PlanRequest {
    id: number
    user_id: number
    user_name: string
    user_company: string
    plan_id: number
    plan_name: string
    duration: string
    created_at: string
}

const requests = ref<PlanRequest[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedDuration = ref<string | null>(null)

const durations = ['monthly', 'yearly']

const headers = [
    { title: 'Company (User)', key: 'user', sortable: false },
    { title: 'Requested Plan', key: 'plan', sortable: false },
    { title: 'Duration', key: 'duration', sortable: true },
    { title: 'Date Requested', key: 'created_at', sortable: true },
    { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch items
const fetchRequests = async () => {
    try {
        loading.value = true
        // Simulate API
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        let data = [
            {
                id: 1,
                user_id: 101,
                user_name: 'John Doe',
                user_company: 'Acme Corp',
                plan_id: 2,
                plan_name: 'Pro Plan',
                duration: 'yearly',
                created_at: '2024-03-10T14:30:00Z',
            },
            {
                id: 2,
                user_id: 105,
                user_name: 'Sarah Smith',
                user_company: 'TechNova',
                plan_id: 2,
                plan_name: 'Pro Plan',
                duration: 'monthly',
                created_at: '2024-03-12T09:15:00Z',
            }
        ]

        if (selectedDuration.value) {
            data = data.filter(r => r.duration === selectedDuration.value)
        }

        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(r =>
                r.user_company.toLowerCase().includes(q) ||
                r.user_name.toLowerCase().includes(q)
            )
        }

        requests.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching plan requests:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchRequests()
})

const handleSearch = () => {
    page.value = 1
    fetchRequests()
}

const handleApprove = async (id: number) => {
    if (confirm('Are you sure you want to approve this plan upgrade?')) {
        console.log('Approve plan request:', id)
        // Refresh
        requests.value = requests.value.filter(r => r.id !== id)
        totalItems.value--
    }
}

const handleReject = async (id: number) => {
    if (confirm('Are you sure you want to reject this plan upgrade entirely?')) {
        console.log('Reject and delete plan request:', id)
        // Refresh
        requests.value = requests.value.filter(r => r.id !== id)
        totalItems.value--
    }
}

</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Plan Upgrade Requests
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Review and approve manual subscription upgrade requests from companies.
                </p>
            </div>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" placeholder="Search company or user..."
                            prepend-inner-icon="tabler-search" clearable @keyup.enter="handleSearch"
                            @click:clear="handleSearch" hide-details />
                    </VCol>
                    <VCol cols="12" md="3">
                        <VSelect v-model="selectedDuration" :items="durations" label="Duration"
                            placeholder="All Durations" clearable @update:model-value="handleSearch" hide-details
                            class="text-capitalize" />
                    </VCol>
                    <VCol cols="12" md="2">
                        <VBtn color="primary" block @click="handleSearch">
                            Search
                        </VBtn>
                    </VCol>
                </VRow>
            </VCardText>
        </VCard>

        <!-- Data Table -->
        <VCard>
            <VDataTable :headers="headers as any" :items="requests" :loading="loading" :items-per-page="itemsPerPage"
                :page="page" :items-length="totalItems" @update:page="page = $event; fetchRequests()"
                @update:items-per-page="itemsPerPage = $event; fetchRequests()">

                <template #item.user="{ item }">
                    <div class="d-flex flex-column">
                        <span class="font-weight-medium text-high-emphasis">{{ item.user_company }}</span>
                        <span class="text-caption text-medium-emphasis">{{ item.user_name }}</span>
                    </div>
                </template>

                <template #item.plan="{ item }">
                    <VChip color="primary" variant="tonal" size="small" class="font-weight-medium">
                        {{ item.plan_name }}
                    </VChip>
                </template>

                <template #item.duration="{ item }">
                    <span class="text-capitalize">{{ item.duration }}</span>
                </template>

                <template #item.created_at="{ item }">
                    <span>{{ new Date(item.created_at).toLocaleDateString() }}</span>
                </template>

                <template #item.actions="{ item }">
                    <VBtn icon="tabler-check" variant="text" size="small" color="success" class="mr-1"
                        title="Approve Upgrade" @click="handleApprove(item.id)" />
                    <VBtn icon="tabler-x" variant="text" size="small" color="error" title="Reject & Delete"
                        @click="handleReject(item.id)" />
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
