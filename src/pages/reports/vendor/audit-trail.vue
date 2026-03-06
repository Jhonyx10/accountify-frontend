<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Audit Trail',
    },
})

interface AuditLog {
    id: string
    date: string
    user: string
    action: string
    module: string
    details: string
}

const loading = ref(true)
const logs = ref<AuditLog[]>([])
const search = ref('')

const headers = [
    { title: 'Date & Time', key: 'date', sortable: true },
    { title: 'User', key: 'user', sortable: true },
    { title: 'Action', key: 'action', sortable: true },
    { title: 'Module', key: 'module', sortable: true },
    { title: 'Details', key: 'details', sortable: false },
]

const fetchReport = () => {
    loading.value = true

    // MOCK DATA
    setTimeout(() => {
        let data: AuditLog[] = [
            { id: 'LOG-001', date: '2026-03-05 10:23', user: 'Admin User', action: 'Created', module: 'Invoice', details: 'Created Invoice INV-26-005 for Stark Industries' },
            { id: 'LOG-002', date: '2026-03-05 09:15', user: 'Jane Doe', action: 'Updated', module: 'Customer', details: 'Updated contact details for Globex Inc' },
            { id: 'LOG-003', date: '2026-03-04 16:45', user: 'Admin User', action: 'Deleted', module: 'Bill', details: 'Deleted Bill BILL-26-004' },
            { id: 'LOG-004', date: '2026-03-04 14:30', user: 'John Smith', action: 'Logged In', module: 'System', details: 'Successful login from IP 192.168.1.1' },
            { id: 'LOG-005', date: '2026-03-04 11:20', user: 'Admin User', action: 'Created', module: 'Journal Entry', details: 'Created Journal Entry JE-001 for Depreciation' },
        ]

        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(l => 
                l.user.toLowerCase().includes(q) || 
                l.action.toLowerCase().includes(q) ||
                l.module.toLowerCase().includes(q) ||
                l.details.toLowerCase().includes(q)
            )
        }

        logs.value = data
        loading.value = false
    }, 600)
}

onMounted(() => {
    fetchReport()
})

const getActionColor = (action: string) => {
    if (action === 'Created') return 'success'
    if (action === 'Updated') return 'warning'
    if (action === 'Deleted') return 'error'
    if (action === 'Logged In') return 'info'
    return 'primary'
}
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Audit Trail
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    A chronological record of all system activities and data changes.
                </p>
            </div>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow align="center">
                    <VCol cols="12" md="6">
                        <VTextField
                            v-model="search"
                            label="Search Logs (User, Action, Module, Details)"
                            variant="outlined"
                            hide-details
                            prepend-inner-icon="tabler-search"
                            clearable
                            @click:clear="fetchReport"
                            @keyup.enter="fetchReport"
                        />
                    </VCol>
                    <VCol cols="12" md="2">
                        <VBtn color="primary" block @click="fetchReport" height="40">
                            Search
                        </VBtn>
                    </VCol>
                </VRow>
            </VCardText>
        </VCard>

        <!-- Data Table -->
        <VCard>
            <VDataTable :headers="headers" :items="logs" :loading="loading" hover>
                <template #item.action="{ item }">
                    <VChip :color="getActionColor(item.action)" size="small">
                        {{ item.action }}
                    </VChip>
                </template>
                <template #item.date="{ item }">
                    <span class="text-medium-emphasis">{{ item.date }}</span>
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
