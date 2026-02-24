<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Bank Accounts',
    },
})

interface BankAccount {
    id: number
    bank_name: string
    holder_name: string
    account_number: string
    current_balance: number
    status: string
}

const accounts = ref<BankAccount[]>([])
const loading = ref(true)
const search = ref('')

// Table headers
const headers = [
    { title: 'Bank Name', key: 'bank_name', sortable: true },
    { title: 'Account Holder', key: 'holder_name', sortable: true },
    { title: 'Account Number', key: 'account_number', sortable: false },
    { title: 'Current Balance', key: 'current_balance', sortable: true },
    { title: 'Status', key: 'status', sortable: true },
    { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch accounts
const fetchAccounts = async () => {
    try {
        loading.value = true
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        let data = [
            {
                id: 1,
                bank_name: 'Chase Business',
                holder_name: 'Acme Corporation',
                account_number: '**** **** **** 1234',
                current_balance: 45250.00,
                status: 'Active',
            },
            {
                id: 2,
                bank_name: 'Bank of America',
                holder_name: 'Acme Operations',
                account_number: '**** **** **** 5678',
                current_balance: 12400.50,
                status: 'Active',
            },
            {
                id: 3,
                bank_name: 'Stripe Account',
                holder_name: 'Online Sales',
                account_number: 'acc_123456789',
                current_balance: 5000.00,
                status: 'Inactive',
            }
        ]

        if (search.value) {
            data = data.filter(a =>
                a.bank_name.toLowerCase().includes(search.value.toLowerCase()) ||
                a.account_number.toLowerCase().includes(search.value.toLowerCase())
            )
        }

        accounts.value = data
    } catch (error) {
        console.error('Error fetching bank accounts:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchAccounts()
})

const handleSearch = () => {
    fetchAccounts()
}

const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this account?')) {
        // TODO: Implement delete API call
        console.log('Delete account:', id)
    }
}
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Bank Accounts
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Manage your connected corporate and financial accounts
                </p>
            </div>
            <div class="d-flex gap-4">
                <VBtn color="secondary" variant="tonal" prepend-icon="tabler-exchange" to="/transfers">
                    Transfers Log
                </VBtn>
                <VBtn color="primary" prepend-icon="tabler-plus" to="/bank-accounts/create">
                    Add Account
                </VBtn>
            </div>
        </div>

        <!-- Search/Filter -->
        <VCard class="mb-6">
            <VCardText class="d-flex align-center gap-4">
                <VTextField v-model="search" placeholder="Search by Bank or Account Info..."
                    prepend-inner-icon="tabler-search" density="compact" hide-details class="max-w-md" clearable
                    @keyup.enter="handleSearch" @click:clear="handleSearch" />
                <VBtn color="primary" @click="handleSearch">Search</VBtn>
            </VCardText>
        </VCard>

        <!-- Visual Dashboard Cards -->
        <VRow class="mb-6" v-if="!loading">
            <VCol cols="12" md="4" v-for="account in accounts.slice(0, 3)" :key="'card-' + account.id">
                <VCard elevation="2" class="position-relative overflow-hidden">
                    <div class="position-absolute" style="top: 0; left: 0; width: 4px; height: 100%;"
                        :class="account.status === 'Active' ? 'bg-success' : 'bg-warning'"></div>
                    <VCardText class="pa-5">
                        <div class="d-flex justify-space-between align-start mb-4">
                            <div>
                                <h3 class="text-h6 font-weight-bold mb-1">{{ account.bank_name }}</h3>
                                <div class="text-caption text-medium-emphasis">{{ account.account_number }}</div>
                            </div>
                            <VAvatar color="primary" variant="tonal" rounded>
                                <VIcon icon="tabler-building-bank" />
                            </VAvatar>
                        </div>

                        <div class="mb-4">
                            <div class="text-caption font-weight-medium text-uppercase text-medium-emphasis mb-1">
                                Current Balance</div>
                            <div class="text-h4 font-weight-bold text-success">
                                ₱{{ account.current_balance.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                            </div>
                        </div>

                        <div class="d-flex align-center justify-space-between">
                            <VChip :color="account.status === 'Active' ? 'success' : 'warning'" size="x-small">
                                {{ account.status }}
                            </VChip>
                            <VBtn variant="text" size="small" color="primary" append-icon="tabler-arrow-right"
                                :to="`/bank-accounts/${account.id}`">
                                View Details
                            </VBtn>
                        </div>
                    </VCardText>
                </VCard>
            </VCol>
        </VRow>

        <!-- Data Table Ledger -->
        <VCard title="Ledger Overview">
            <VDataTable :headers="headers" :items="accounts" :loading="loading" hide-default-footer>
                <template #item.bank_name="{ item }">
                    <RouterLink :to="`/bank-accounts/${item.id}`"
                        class="text-primary font-weight-medium text-decoration-none">
                        {{ item.bank_name }}
                    </RouterLink>
                </template>

                <template #item.current_balance="{ item }">
                    <strong>₱{{ item.current_balance.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</strong>
                </template>

                <template #item.status="{ item }">
                    <VChip :color="item.status === 'Active' ? 'success' : 'warning'" size="small">
                        {{ item.status }}
                    </VChip>
                </template>

                <template #item.actions="{ item }">
                    <VBtn icon="tabler-eye" variant="text" size="small" color="info"
                        :to="`/bank-accounts/${item.id}`" />
                    <VBtn icon="tabler-edit" variant="text" size="small" color="warning"
                        :to="`/bank-accounts/${item.id}/edit`" />
                    <VBtn icon="tabler-trash" variant="text" size="small" color="error"
                        @click="handleDelete(item.id)" />
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
