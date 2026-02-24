<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePage({
    meta: {
        title: 'Assets',
    },
})

interface Asset {
    id: number
    name: string
    purchase_date: string
    supported_date: string
    amount: number
    description: string | null
    created_at: string
}

const assets = ref<Asset[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)

const headers = [
    { title: 'Name', key: 'name', sortable: true },
    { title: 'Purchase Date', key: 'purchase_date', sortable: true },
    { title: 'Supported Date', key: 'supported_date', sortable: true },
    { title: 'Amount', key: 'amount', sortable: true },
    { title: 'Actions', key: 'actions', sortable: false },
]

// Dialog State
const isDialogVisible = ref(false)
const dialogMode = ref<'add' | 'edit'>('add')
const isSubmitting = ref(false)
const formRef = ref()

const defaultForm = {
    id: 0,
    name: '',
    purchase_date: '',
    supported_date: '',
    amount: '',
    description: '',
}

const form = ref({ ...defaultForm })

const rules = {
    required: (v: any) => !!v || 'Required',
}

// Fetch items
const fetchAssets = async () => {
    try {
        loading.value = true
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data
        let data = [
            {
                id: 1,
                name: 'Dell XPS 15 Laptops',
                purchase_date: '2023-01-15',
                supported_date: '2026-01-15',
                amount: 7500.00,
                description: 'Purchased 5 laptops for development team.',
                created_at: '2023-01-15T08:00:00Z',
            },
            {
                id: 2,
                name: 'Office Furniture (Desks)',
                purchase_date: '2022-11-20',
                supported_date: '2032-11-20',
                amount: 25000.00,
                description: 'Initial office setup.',
                created_at: '2022-11-20T09:30:00Z',
            },
            {
                id: 3,
                name: 'Company Vehicle - Ford Transit',
                purchase_date: '2024-02-10',
                supported_date: '2029-02-10',
                amount: 45000.00,
                description: 'Delivery vehicle for local logistics.',
                created_at: '2024-02-10T14:15:00Z',
            }
        ]

        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(a => a.name.toLowerCase().includes(q))
        }

        assets.value = data
        totalItems.value = data.length
    } catch (error) {
        console.error('Error fetching assets:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchAssets()
})

const handleSearch = () => {
    page.value = 1
    fetchAssets()
}

const openAddDialog = () => {
    form.value = { ...defaultForm }
    dialogMode.value = 'add'
    isDialogVisible.value = true
}

const openEditDialog = (item: Asset) => {
    form.value = {
        id: item.id,
        name: item.name,
        purchase_date: item.purchase_date,
        supported_date: item.supported_date,
        amount: item.amount.toString(),
        description: item.description || '',
    }
    dialogMode.value = 'edit'
    isDialogVisible.value = true
}

const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this asset?')) {
        console.log('Delete asset:', id)
    }
}

const submitForm = async () => {
    const { valid } = await formRef.value.validate()

    if (valid) {
        isSubmitting.value = true
        try {
            console.log(`Submit Asset (${dialogMode.value}):`, form.value)
            // Simulate API
            await new Promise(resolve => setTimeout(resolve, 800))

            isDialogVisible.value = false
            fetchAssets() // Refresh list
        } catch (error) {
            console.error('Submission error', error)
        } finally {
            isSubmitting.value = false
        }
    }
}

</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Assets
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Manage company assets and depreciation schedules.
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-plus" @click="openAddDialog">
                Add Asset
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="4">
                        <VTextField v-model="search" placeholder="Search asset name..."
                            prepend-inner-icon="tabler-search" clearable @keyup.enter="handleSearch"
                            @click:clear="handleSearch" hide-details />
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
            <VDataTable :headers="headers as any" :items="assets" :loading="loading" :items-per-page="itemsPerPage"
                :page="page" :items-length="totalItems" @update:page="page = $event; fetchAssets()"
                @update:items-per-page="itemsPerPage = $event; fetchAssets()">

                <template #item.name="{ item }">
                    <span class="font-weight-medium">{{ item.name }}</span>
                    <div v-if="item.description" class="text-caption text-medium-emphasis text-truncate"
                        style="max-width: 250px;">
                        {{ item.description }}
                    </div>
                </template>

                <template #item.purchase_date="{ item }">
                    <span>{{ item.purchase_date }}</span>
                </template>

                <template #item.supported_date="{ item }">
                    <span>{{ item.supported_date }}</span>
                </template>

                <template #item.amount="{ item }">
                    <span class="font-weight-medium">₱{{ Number(item.amount).toLocaleString('en-PH', {
                        minimumFractionDigits: 2 }) }}</span>
                </template>

                <template #item.actions="{ item }">
                    <VBtn icon="tabler-edit" variant="text" size="small" color="warning"
                        @click="openEditDialog(item)" />
                    <VBtn icon="tabler-trash" variant="text" size="small" color="error"
                        @click="handleDelete(item.id)" />
                </template>
            </VDataTable>
        </VCard>

        <!-- Add/Edit Dialog -->
        <VDialog v-model="isDialogVisible" max-width="600px">
            <VCard>
                <VCardTitle class="pa-6 border-b d-flex justify-space-between align-center">
                    <span class="text-h6">{{ dialogMode === 'add' ? 'Add New Asset' : 'Edit Asset' }}</span>
                    <VBtn icon="tabler-x" variant="text" size="small" @click="isDialogVisible = false" />
                </VCardTitle>
                <VCardText class="pa-6">
                    <VForm ref="formRef" @submit.prevent="submitForm">
                        <VRow>
                            <VCol cols="12">
                                <VTextField v-model="form.name" label="Asset Name" placeholder="e.g. MacBook Pro 16"
                                    :rules="[rules.required]" required />
                            </VCol>

                            <VCol cols="12" md="6">
                                <AppDateTimePicker v-model="form.purchase_date" label="Purchase Date"
                                    :config="{ enableTime: false, dateFormat: 'Y-m-d' }" :rules="[rules.required]"
                                    required />
                            </VCol>

                            <VCol cols="12" md="6">
                                <AppDateTimePicker v-model="form.supported_date" label="Supported Date"
                                    :config="{ enableTime: false, dateFormat: 'Y-m-d' }" :rules="[rules.required]"
                                    required />
                            </VCol>

                            <VCol cols="12">
                                <VTextField v-model="form.amount" label="Amount" type="number" prefix="₱"
                                    :rules="[rules.required]" required />
                            </VCol>

                            <VCol cols="12">
                                <VTextarea v-model="form.description" label="Description" rows="3"
                                    placeholder="Optional details..." />
                            </VCol>
                        </VRow>
                    </VForm>
                </VCardText>
                <VCardActions class="pa-6 border-t d-flex justify-end gap-3">
                    <VBtn variant="tonal" color="secondary" @click="isDialogVisible = false">Cancel</VBtn>
                    <VBtn color="primary" @click="submitForm" :loading="isSubmitting">
                        {{ dialogMode === 'add' ? 'Save Asset' : 'Update Asset' }}
                    </VBtn>
                </VCardActions>
            </VCard>
        </VDialog>
    </div>
</template>
