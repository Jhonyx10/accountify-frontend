<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

definePage({
    meta: {
        layout: 'default',
        title: 'Account Details',
    },
})

const route = useRoute()
const loading = ref(true)

interface BankAccount {
    id: number
    bank_name: string
    holder_name: string
    account_number: string
    current_balance: number
    initial_balance: number
    contact_number: string | null
    bank_address: string | null
    status: string
    created_at: string
}

// Mock Transactions
interface Transaction {
    id: number
    date: string
    description: string
    reference: string
    amount: number
    type: 'Credit' | 'Debit'
}

const account = ref<BankAccount | null>(null)
const transactions = ref<Transaction[]>([])

const fetchAccountDetails = async () => {
    try {
        loading.value = true
        const accountId = route.params.id

        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        account.value = {
            id: Number(accountId),
            bank_name: 'Chase Business',
            holder_name: 'Acme Corporation',
            account_number: '**** **** **** 1234',
            current_balance: 45250.00,
            initial_balance: 5000.00,
            contact_number: '1-800-CHASE-BIZ',
            bank_address: '123 Wall St, NY, NY 10005',
            status: 'Active',
            created_at: '2023-11-20',
        }

        transactions.value = [
            { id: 1, date: '2024-03-24', description: 'Client Payment - Inv-0042', reference: 'DEP-9874', amount: 4500.00, type: 'Credit' },
            { id: 2, date: '2024-03-22', description: 'Office Supplies', reference: 'POS-1122', amount: 156.50, type: 'Debit' },
            { id: 3, date: '2024-03-20', description: 'Monthly SaaS Subscriptions', reference: 'ACH-4433', amount: 849.00, type: 'Debit' },
            { id: 4, date: '2024-03-15', description: 'Transfer from Stripe', reference: 'TRF-55X9', amount: 12000.00, type: 'Credit' },
        ]

    } catch (error) {
        console.error('Error fetching account details:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchAccountDetails()
})

const transactionHeaders = [
    { title: 'Date', key: 'date' },
    { title: 'Description', key: 'description' },
    { title: 'Reference', key: 'reference' },
    { title: 'Amount', key: 'amount', align: 'end' },
]

const getStatusColor = (status: string) => {
    return status === 'Active' ? 'success' : 'warning'
}
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Account Details
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    View banking information and recent activity
                </p>
            </div>
            <div class="d-flex gap-4">
                <VBtn v-if="account" color="warning" variant="tonal" prepend-icon="tabler-edit"
                    :to="`/bank-accounts/${account.id}/edit`">
                    Edit Account
                </VBtn>
                <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/bank-accounts">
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

        <div v-else-if="account">
            <VRow>
                <!-- High Level Stats -->
                <VCol cols="12" md="4">
                    <VCard class="h-100 position-relative overflow-hidden">
                        <div class="position-absolute" style="top: 0; left: 0; width: 4px; height: 100%;"
                            :class="account.status === 'Active' ? 'bg-success' : 'bg-warning'"></div>
                        <VCardText class="pa-6">
                            <div class="d-flex justify-space-between align-center mb-6">
                                <VAvatar size="54" color="primary" variant="tonal" rounded>
                                    <VIcon icon="tabler-building-bank" size="28" />
                                </VAvatar>
                                <VChip :color="getStatusColor(account.status)" size="small">
                                    {{ account.status }}
                                </VChip>
                            </div>

                            <h3 class="text-h5 font-weight-bold mb-1">{{ account.bank_name }}</h3>
                            <p class="text-body-2 text-medium-emphasis mb-6">Account: {{ account.account_number }}</p>

                            <div class="mb-6">
                                <div class="text-caption text-medium-emphasis text-uppercase font-weight-medium mb-1">
                                    Available Balance</div>
                                <div class="text-h3 font-weight-bold text-success">
                                    ₱{{ account.current_balance.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                                </div>
                            </div>

                            <VDivider class="mb-4" />

                            <VList density="compact" class="pa-0">
                                <VListItem class="px-0">
                                    <template #prepend>
                                        <VIcon icon="tabler-user" size="20" class="mr-3 text-medium-emphasis" />
                                    </template>
                                    <VListItemTitle class="font-weight-medium">{{ account.holder_name }}
                                    </VListItemTitle>
                                    <VListItemSubtitle>Account Holder</VListItemSubtitle>
                                </VListItem>

                                <VListItem class="px-0" v-if="account.contact_number">
                                    <template #prepend>
                                        <VIcon icon="tabler-phone" size="20" class="mr-3 text-medium-emphasis" />
                                    </template>
                                    <VListItemTitle>{{ account.contact_number }}</VListItemTitle>
                                    <VListItemSubtitle>Bank Contact</VListItemSubtitle>
                                </VListItem>
                            </VList>

                        </VCardText>
                    </VCard>
                </VCol>

                <!-- Details & Activity -->
                <VCol cols="12" md="8">
                    <VCard title="Recent Activity" class="mb-6">
                        <template #append>
                            <VBtn variant="text" color="primary" size="small" to="/transfers">View All Transfers</VBtn>
                        </template>
                        <VCardText class="pa-0">
                            <VDataTable :headers="transactionHeaders as any" :items="transactions" :items-per-page="-1"
                                hide-default-footer class="elevation-0">
                                <template #item.amount="{ item }">
                                    <span class="font-weight-bold"
                                        :class="item.type === 'Credit' ? 'text-success' : ''">
                                        {{ item.type === 'Credit' ? '+' : '-' }}${{ item.amount.toLocaleString('en-PH',
                                        { minimumFractionDigits: 2 }) }}
                                    </span>
                                </template>
                            </VDataTable>
                        </VCardText>
                    </VCard>

                    <VCard title="Institution Data">
                        <VCardText>
                            <VRow>
                                <VCol cols="12" sm="6">
                                    <div class="text-caption text-medium-emphasis">Bank Address</div>
                                    <div class="font-weight-medium mt-1">{{ account.bank_address || 'Not Provided' }}
                                    </div>
                                </VCol>
                                <VCol cols="12" sm="6">
                                    <div class="text-caption text-medium-emphasis">System Integration Date</div>
                                    <div class="font-weight-medium mt-1">{{ account.created_at }}</div>
                                </VCol>
                                <VCol cols="12" sm="6" class="mt-4">
                                    <div class="text-caption text-medium-emphasis">Initial Starting Balance</div>
                                    <div class="font-weight-medium mt-1">₱{{
                                        account.initial_balance.toLocaleString('en-PH', {
                                        minimumFractionDigits: 2 }) }}</div>
                                </VCol>
                            </VRow>
                        </VCardText>
                    </VCard>
                </VCol>
            </VRow>
        </div>

        <!-- Error State -->
        <VRow v-else>
            <VCol cols="12">
                <VAlert color="error" variant="tonal" icon="tabler-alert-circle">
                    Bank account not found.
                </VAlert>
            </VCol>
        </VRow>
    </div>
</template>
