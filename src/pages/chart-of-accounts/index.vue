<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Chart of Accounts',
    },
})

// Types
interface Account {
    id: number
    code: string
    name: string
    type: string
    sub_type: string
    description: string
    is_enabled: boolean
    balance: number
}

// State
const accounts = ref<Account[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedType = ref<string | null>(null)

// Dialog State
const isDialogVisible = ref(false)
const isEditing = ref(false)
const dialogFormRef = ref()
const loadingSubmit = ref(false)

const defaultForm = {
    id: null as number | null,
    code: '',
    name: '',
    type: 'Asset',
    sub_type: '',
    description: '',
    is_enabled: true,
}

const form = ref({ ...defaultForm })

// Constants
const accountTypes = ['Asset', 'Liability', 'Equity', 'Income', 'Expense']
const typeSubTypes: Record<string, string[]> = {
    'Asset': ['Current Asset', 'Fixed Asset', 'Non-Current Asset', 'Bank', 'Cash', 'Inventory'],
    'Liability': ['Current Liability', 'Non-Current Liability', 'Credit Card'],
    'Equity': ['Owner\'s Equity', 'Retained Earnings'],
    'Income': ['Operating Income', 'Non-Operating Income'],
    'Expense': ['Operating Expense', 'Cost of Goods Sold', 'Non-Operating Expense']
}

const headers = [
    { title: 'Code', key: 'code', sortable: true },
    { title: 'Name', key: 'name', sortable: true },
    { title: 'Type', key: 'type', sortable: true },
    { title: 'Sub Type', key: 'sub_type', sortable: true },
    { title: 'Balance', key: 'balance', sortable: true, align: 'end' },
    { title: 'Status', key: 'is_enabled', sortable: true },
    { title: 'Actions', key: 'actions', sortable: false },
]

const rules = {
    required: (value: any) => !!value || 'Required.',
}

// Fetch Logic
const fetchAccounts = async () => {
    try {
        loading.value = true
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        let data: Account[] = [
            { id: 1, code: '1000', name: 'Cash', type: 'Asset', sub_type: 'Bank', description: 'Main cash account', is_enabled: true, balance: 14500.00 },
            { id: 2, code: '1200', name: 'Accounts Receivable', type: 'Asset', sub_type: 'Current Asset', description: 'Unpaid customer invoices', is_enabled: true, balance: 5200.50 },
            { id: 3, code: '2000', name: 'Accounts Payable', type: 'Liability', sub_type: 'Current Liability', description: 'Unpaid vendor bills', is_enabled: true, balance: 1250.00 },
            { id: 4, code: '3000', name: 'Owner\'s Equity', type: 'Equity', sub_type: 'Owner\'s Equity', description: 'Initial investment', is_enabled: true, balance: 10000.00 },
            { id: 5, code: '4000', name: 'Sales Revenue', type: 'Income', sub_type: 'Operating Income', description: 'Revenue from main services', is_enabled: true, balance: 8450.50 },
            { id: 6, code: '6000', name: 'Rent Expense', type: 'Expense', sub_type: 'Operating Expense', description: 'Office rent', is_enabled: true, balance: 0.00 },
            { id: 7, code: '6010', name: 'Utilities', type: 'Expense', sub_type: 'Operating Expense', description: 'Electricity and internet', is_enabled: false, balance: 0.00 },
        ]

        if (selectedType.value && selectedType.value !== 'All') {
            data = data.filter(a => a.type === selectedType.value)
        }

        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(a =>
                a.name.toLowerCase().includes(q) ||
                a.code.toLowerCase().includes(q)
            )
        }

        accounts.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching accounts:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchAccounts()
})

const handleSearch = () => {
    page.value = 1
    fetchAccounts()
}

// Dialog Logic
const openDialog = (account?: Account) => {
    if (account) {
        isEditing.value = true
        form.value = {
            id: account.id,
            code: account.code,
            name: account.name,
            type: account.type,
            sub_type: account.sub_type,
            description: account.description,
            is_enabled: account.is_enabled
        }
    } else {
        isEditing.value = false
        form.value = { ...defaultForm }
    }
    isDialogVisible.value = true
}

const closeDialog = () => {
    isDialogVisible.value = false
    dialogFormRef.value?.resetValidation()
    form.value = { ...defaultForm }
}

const submitForm = async () => {
    const { valid } = await dialogFormRef.value.validate()

    if (valid) {
        loadingSubmit.value = true
        try {
            // TODO: Replace with actual API call
            console.log(isEditing.value ? 'Updating account:' : 'Creating account:', form.value)
            await new Promise(resolve => setTimeout(resolve, 500))

            fetchAccounts()
            closeDialog()
        } catch (error) {
            console.error('Error saving account:', error)
        } finally {
            loadingSubmit.value = false
        }
    }
}

const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this account? It cannot be deleted if transactions are associated with it.')) {
        console.log('Delete account:', id)
    }
}

const getTypeColor = (type: string) => {
    const map: Record<string, string> = {
        'Asset': 'info',
        'Liability': 'warning',
        'Equity': 'primary',
        'Income': 'success',
        'Expense': 'error',
    }
    return map[type] || 'secondary'
}

const handleTypeChange = () => {
    // Reset subtype when type changes
    form.value.sub_type = ''
}
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Chart of Accounts
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Manage your accounting structure and view balances.
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-plus" @click="openDialog()">
                Add Account
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" placeholder="Search code or name..."
                            prepend-inner-icon="tabler-search" clearable @keyup.enter="handleSearch"
                            @click:clear="handleSearch" />
                    </VCol>
                    <VCol cols="12" md="3">
                        <VSelect v-model="selectedType" :items="['All', ...accountTypes]" label="Account Type"
                            placeholder="All Types" clearable @update:model-value="handleSearch" />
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
            <VDataTable :headers="headers as any" :items="accounts" :loading="loading" :items-per-page="itemsPerPage"
                :page="page" :items-length="totalItems" @update:page="page = $event; fetchAccounts()"
                @update:items-per-page="itemsPerPage = $event; fetchAccounts()">

                <template #item.code="{ item }">
                    <span class="font-weight-bold">{{ item.code }}</span>
                </template>

                <template #item.name="{ item }">
                    <span class="font-weight-medium">{{ item.name }}</span>
                    <div v-if="item.description" class="text-caption text-medium-emphasis">
                        {{ item.description }}
                    </div>
                </template>

                <template #item.type="{ item }">
                    <VChip :color="getTypeColor(item.type)" size="small" variant="tonal">
                        {{ item.type }}
                    </VChip>
                </template>

                <template #item.sub_type="{ item }">
                    <span class="text-caption">{{ item.sub_type }}</span>
                </template>

                <template #item.balance="{ item }">
                    <strong>₱{{ item.balance.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</strong>
                </template>

                <template #item.is_enabled="{ item }">
                    <VChip :color="item.is_enabled ? 'success' : 'secondary'" size="small">
                        {{ item.is_enabled ? 'Active' : 'Disabled' }}
                    </VChip>
                </template>

                <template #item.actions="{ item }">
                    <VBtn icon="tabler-edit" variant="text" size="small" color="warning" @click="openDialog(item)" />
                    <VBtn icon="tabler-trash" variant="text" size="small" color="error"
                        @click="handleDelete(item.id)" />
                </template>
            </VDataTable>
        </VCard>

        <!-- Add/Edit Dialog -->
        <VDialog v-model="isDialogVisible" max-width="600" persistent>
            <VCard>
                <VCardTitle class="d-flex justify-space-between align-center pa-4 bg-var-theme-surface border-b">
                    <span class="text-h6">{{ isEditing ? 'Edit Account' : 'Add New Account' }}</span>
                    <VBtn icon="tabler-x" variant="text" density="comfortable" @click="closeDialog" />
                </VCardTitle>

                <VCardText class="pt-6">
                    <VForm ref="dialogFormRef" @submit.prevent="submitForm">
                        <VRow>
                            <VCol cols="12" md="4">
                                <VTextField v-model="form.code" label="Account Code" :rules="[rules.required]"
                                    placeholder="e.g. 1000" />
                            </VCol>
                            <VCol cols="12" md="8">
                                <VTextField v-model="form.name" label="Account Name" :rules="[rules.required]"
                                    placeholder="e.g. Cash" />
                            </VCol>

                            <VCol cols="12" md="6">
                                <VSelect v-model="form.type" :items="accountTypes" label="Account Type"
                                    :rules="[rules.required]" @update:model-value="handleTypeChange" />
                            </VCol>
                            <VCol cols="12" md="6">
                                <VSelect v-model="form.sub_type" :items="typeSubTypes[form.type] || []"
                                    label="Sub Type" :rules="[rules.required]" :disabled="!form.type"
                                    placeholder="Select Sub Type" />
                            </VCol>

                            <VCol cols="12">
                                <VTextarea v-model="form.description" label="Description" rows="2"
                                    placeholder="Optional details about this account..." />
                            </VCol>

                            <VCol cols="12">
                                <VSwitch v-model="form.is_enabled" color="success"
                                    :label="form.is_enabled ? 'Account Active' : 'Account Disabled'" />
                            </VCol>
                        </VRow>

                        <div class="d-flex justify-end gap-3 mt-6">
                            <VBtn color="secondary" variant="tonal" @click="closeDialog">Cancel</VBtn>
                            <VBtn type="submit" color="primary" :loading="loadingSubmit">
                                {{ isEditing ? 'Update Account' : 'Create Account' }}
                            </VBtn>
                        </div>
                    </VForm>
                </VCardText>
            </VCard>
        </VDialog>
    </div>
</template>
