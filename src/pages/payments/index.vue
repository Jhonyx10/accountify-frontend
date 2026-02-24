<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Payments',
    },
})

interface Payment {
    id: number
    date: string
    amount: number
    account: string
    vendor: string | null
    bill_number: string | null
    category: string
    reference: string
}

const payments = ref<Payment[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedCategory = ref<string | null>(null)

const categoryOptions = ['All', 'Operating Expense', 'Cost of Goods', 'Payroll', 'Other']

// Table headers
const headers = [
    { title: 'Date', key: 'date', sortable: true },
    { title: 'Amount', key: 'amount', sortable: true, align: 'end' },
    { title: 'Account', key: 'account', sortable: true },
    { title: 'Vendor', key: 'vendor', sortable: true },
    { title: 'Related Bill', key: 'bill_number', sortable: true },
    { title: 'Category', key: 'category', sortable: true },
    { title: 'Reference', key: 'reference', sortable: true },
    { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch payments
const fetchPayments = async () => {
    try {
        loading.value = true
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        let data = [
            {
                id: 1,
                date: '2024-03-24',
                amount: 3450.00,
                account: 'Chase Business',
                vendor: 'Acme Cloud Hosting',
                bill_number: 'BILL-0042',
                category: 'Operating Expense',
                reference: 'PAY-10022',
            },
            {
                id: 2,
                date: '2024-03-26',
                amount: 8200.50,
                account: 'Bank of America',
                vendor: 'LexCorp Logistics',
                bill_number: 'BILL-0043',
                category: 'Cost of Goods',
                reference: 'PAY-10023',
            },
            {
                id: 3,
                date: '2024-03-28',
                amount: 155.00,
                account: 'Chase Business',
                vendor: null,
                bill_number: null,
                category: 'Other',
                reference: 'PAY-10024',
            }
        ]

        if (selectedCategory.value && selectedCategory.value !== 'All') {
            data = data.filter(p => p.category === selectedCategory.value)
        }

        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(p =>
                p.reference.toLowerCase().includes(q) ||
                (p.vendor && p.vendor.toLowerCase().includes(q)) ||
                p.account.toLowerCase().includes(q)
            )
        }

        payments.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching payments:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchPayments()
})

const handleSearch = () => {
    page.value = 1
    fetchPayments()
}

const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this payment record?')) {
        // TODO: Implement delete API call
        console.log('Delete payment:', id)
    }
}
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Payments
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Track outgoing funds, expenses, and bill settlements
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-plus" to="/payments/create">
                Record Payment
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" placeholder="Search reference, vendor or account..."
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
            <VDataTable :headers="headers as any" :items="payments" :loading="loading" :items-per-page="itemsPerPage"
                :page="page" :items-length="totalItems" @update:page="page = $event; fetchPayments()"
                @update:items-per-page="itemsPerPage = $event; fetchPayments()">
                <template #item.reference="{ item }">
                    <RouterLink :to="`/payments/${item.id}`"
                        class="text-primary font-weight-medium text-decoration-none">
                        {{ item.reference }}
                    </RouterLink>
                </template>

                <template #item.amount="{ item }">
                    <strong class="text-error">-₱{{ item.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 })
                        }}</strong>
                </template>

                <template #item.bill_number="{ item }">
                    <span v-if="item.bill_number">{{ item.bill_number }}</span>
                    <span v-else class="text-medium-emphasis text-caption font-italic">Direct Pay</span>
                </template>

                <template #item.category="{ item }">
                    <VChip size="small" variant="tonal" color="warning">
                        {{ item.category }}
                    </VChip>
                </template>

                <template #item.actions="{ item }">
                    <VBtn icon="tabler-eye" variant="text" size="small" color="info" :to="`/payments/${item.id}`" />
                    <VBtn icon="tabler-edit" variant="text" size="small" color="warning"
                        :to="`/payments/${item.id}/edit`" />
                    <VBtn icon="tabler-trash" variant="text" size="small" color="error"
                        @click="handleDelete(item.id)" />
                </template>
            </VDataTable>
        </VCard>
    </div>
</template>
