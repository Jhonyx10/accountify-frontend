<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

definePage({
    meta: {
        layout: 'default',
        title: 'Company Details',
    },
})

const route = useRoute()
const loading = ref(true)

interface Company {
    id: number
    name: string
    email: string
    contact: string
    tax_number: string
    website: string
    address: string
    city: string
    state: string
    country: string
    zip: string
    status: string
    created_at: string
}

// Mock associated users for this company
interface CompanyUser {
    id: number
    name: string
    email: string
    role: string
}

const company = ref<Company | null>(null)
const users = ref<CompanyUser[]>([])

const fetchCompanyDetails = async () => {
    try {
        loading.value = true
        const companyId = route.params.id

        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        company.value = {
            id: Number(companyId),
            name: 'Acme Corporation',
            email: 'info@acmecorp.com',
            contact: '+1 555-0199',
            tax_number: 'TX-998877',
            website: 'https://acmecorp.com',
            address: '123 Business Rd, Suite 100',
            city: 'Metropolis',
            state: 'NY',
            country: 'USA',
            zip: '10001',
            status: 'Active',
            created_at: '2023-11-15'
        }

        users.value = [
            { id: 101, name: 'Alice Smith', email: 'alice@acmecorp.com', role: 'Admin' },
            { id: 102, name: 'Bob Jones', email: 'bob@acmecorp.com', role: 'Manager' },
            { id: 103, name: 'Charlie Brown', email: 'charlie@acmecorp.com', role: 'Staff' },
        ]

    } catch (error) {
        console.error('Error fetching company details:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchCompanyDetails()
})

const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
        'Active': 'success',
        'Inactive': 'warning',
        'Suspended': 'error'
    }
    return map[status] || 'primary'
}

const userHeaders = [
    { title: 'User Name', key: 'name' },
    { title: 'Email', key: 'email' },
    { title: 'Role', key: 'role' },
]
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Company Profile
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    View tenant details and associated users
                </p>
            </div>
            <div class="d-flex gap-4">
                <VBtn v-if="company" color="warning" variant="tonal" prepend-icon="tabler-edit"
                    :to="`/companies/${company.id}/edit`">
                    Edit Profile
                </VBtn>
                <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/companies">
                    Back
                </VBtn>
            </div>
        </div>

        <!-- Content Skeleton -->
        <VRow v-if="loading">
            <VCol cols="12" class="text-center">
                <VProgressCircular indeterminate color="primary" />
            </VCol>
        </VRow>

        <div v-else-if="company">
            <VRow>
                <!-- Top Overview -->
                <VCol cols="12" md="4">
                    <VCard class="h-100 text-center custom-padding">
                        <VCardText class="d-flex flex-column align-center justify-center pa-6">
                            <VAvatar size="100" color="primary" variant="tonal" class="mb-4">
                                <span class="text-h2 font-weight-medium">{{ company.name.charAt(0) }}</span>
                            </VAvatar>

                            <h3 class="text-h5 font-weight-bold mb-1">{{ company.name }}</h3>
                            <div class="text-body-2 text-medium-emphasis mb-4">{{ company.email }}</div>

                            <VChip :color="getStatusColor(company.status)" size="small" class="text-uppercase mb-4">
                                {{ company.status }}
                            </VChip>

                            <VDivider class="w-100 mb-4" />

                            <div class="w-100 text-left">
                                <div class="d-flex align-center mb-2">
                                    <VIcon icon="tabler-phone" size="20" color="secondary" class="mr-2" />
                                    <span class="text-body-2">{{ company.contact }}</span>
                                </div>
                                <div class="d-flex align-center mb-2" v-if="company.website">
                                    <VIcon icon="tabler-world" size="20" color="secondary" class="mr-2" />
                                    <a :href="company.website" target="_blank"
                                        class="text-body-2 text-decoration-none text-primary">{{ company.website }}</a>
                                </div>
                                <div class="d-flex align-center">
                                    <VIcon icon="tabler-calendar" size="20" color="secondary" class="mr-2" />
                                    <span class="text-body-2">Joined: {{ company.created_at }}</span>
                                </div>
                            </div>

                        </VCardText>
                    </VCard>
                </VCol>

                <!-- Company Data -->
                <VCol cols="12" md="8">
                    <VCard title="Headquarters Info" class="mb-6">
                        <VCardText>
                            <VRow>
                                <VCol cols="12" sm="6">
                                    <div class="text-caption text-medium-emphasis">Tax/Registration Number</div>
                                    <div class="font-weight-medium mt-1">{{ company.tax_number || 'N/A' }}</div>
                                </VCol>
                                <VCol cols="12" sm="6">
                                    <div class="text-caption text-medium-emphasis">Address</div>
                                    <div class="font-weight-medium mt-1">
                                        {{ company.address }}<br>
                                        {{ company.city }}, {{ company.state }} {{ company.zip }}<br>
                                        {{ company.country }}
                                    </div>
                                </VCol>
                            </VRow>
                        </VCardText>
                    </VCard>

                    <!-- Associated Users Table -->
                    <VCard title="Company Users">
                        <VCardText class="pa-0">
                            <VDataTable :headers="userHeaders as any" :items="users" :items-per-page="-1"
                                hide-default-footer class="elevation-0">
                                <template #item.name="{ item }">
                                    <span class="font-weight-medium">{{ item.name }}</span>
                                </template>
                                <template #item.role="{ item }">
                                    <VChip size="x-small" :color="item.role === 'Admin' ? 'primary' : 'secondary'"
                                        variant="tonal">
                                        {{ item.role }}
                                    </VChip>
                                </template>
                            </VDataTable>
                        </VCardText>
                        <VDivider />
                        <VCardText class="d-flex justify-end p-2 bg-var-theme-background">
                            <VBtn variant="text" color="primary" size="small" prepend-icon="tabler-plus"
                                to="/users/create">
                                Add User to Company
                            </VBtn>
                        </VCardText>
                    </VCard>

                </VCol>
            </VRow>
        </div>

        <!-- Error State -->
        <VRow v-else>
            <VCol cols="12">
                <VAlert color="error" variant="tonal" icon="tabler-alert-circle">
                    Company not found.
                </VAlert>
            </VCol>
        </VRow>
    </div>
</template>
