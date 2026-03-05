<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { $api } from '@/utils/api'

definePage({
    meta: {
        title: 'Notification Templates',
    },
})

interface NotificationTemplate {
    id: number
    name: string
    slug: string
    created_at: string
}

const templates = ref<NotificationTemplate[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)

const headers = [
    { title: 'Template Name', key: 'name', sortable: true },
    { title: 'Slug', key: 'slug', sortable: true },
    { title: 'Created At', key: 'created_at', sortable: true },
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
    slug: '',
}

const form = ref({ ...defaultForm })

// Rules
const rules = {
    required: (v: any) => !!v || 'This field is required',
}

// Fetch items
const fetchTemplates = async () => {
    loading.value = true
    
    // MOCK DATA for preview
    setTimeout(() => {
        const mockData: NotificationTemplate[] = [
            { id: 1, name: 'User Registration', slug: 'user_registration', created_at: '2026-03-01T09:00:00Z' },
            { id: 2, name: 'Plan Upgrade Request', slug: 'plan_upgrade_request', created_at: '2026-03-02T11:45:00Z' },
            { id: 3, name: 'Order Refunded', slug: 'order_refunded', created_at: '2026-03-03T16:20:00Z' },
            { id: 4, name: 'Company Suspended', slug: 'company_suspended', created_at: '2026-03-04T08:10:00Z' }
        ]
        
        let data = [...mockData]
        
        if (search.value) {
            const q = search.value.toLowerCase()
            data = data.filter(t => t.name.toLowerCase().includes(q) || t.slug.toLowerCase().includes(q))
        }
        
        templates.value = data
        totalItems.value = data.length
        loading.value = false
    }, 600)
}

onMounted(() => {
    fetchTemplates()
})

const handleSearch = () => {
    page.value = 1
    fetchTemplates()
}

const openAddDialog = () => {
    dialogMode.value = 'add'
    form.value = { ...defaultForm }
    isDialogVisible.value = true
}

const openEditDialog = (item: NotificationTemplate) => {
    dialogMode.value = 'edit'
    form.value = {
        id: item.id,
        name: item.name,
        slug: item.slug,
    }
    isDialogVisible.value = true
}

const submitForm = async () => {
    const { valid } = await formRef.value.validate()

    if (valid) {
        isSubmitting.value = true
        try {
            const payload = {
                name: form.value.name,
                slug: form.value.slug || null,
            }

            if (dialogMode.value === 'add') {
                await $api('/notification-templates', {
                    method: 'POST',
                    body: payload,
                })
            } else {
                await $api(`/notification-templates/${form.value.id}`, {
                    method: 'PUT',
                    body: payload,
                })
            }

            isDialogVisible.value = false
            fetchTemplates()
        } catch (error: any) {
            console.error('Submission error', error)
            alert(error?.response?._data?.message || 'Failed to save template')
        } finally {
            isSubmitting.value = false
        }
    }
}

const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this notification template?')) {
        try {
            await $api(`/notification-templates/${id}`, { method: 'DELETE' })
            fetchTemplates()
        } catch (error: any) {
            console.error('Delete error', error)
            alert(error?.response?._data?.message || 'Failed to delete template')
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
                    Notification Templates
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Manage system notification templates.
                </p>
            </div>
            <VBtn color="primary" prepend-icon="tabler-plus" @click="openAddDialog">
                Add Template
            </VBtn>
        </div>

        <!-- Filters -->
        <VCard class="mb-6">
            <VCardText>
                <VRow>
                    <VCol cols="12" md="6">
                        <VTextField v-model="search" placeholder="Search templates by name or slug..."
                            prepend-inner-icon="tabler-search" clearable @keyup.enter="handleSearch"
                            @click:clear="handleSearch" hide-details />
                    </VCol>
                    <VCol cols="12" md="3">
                        <VBtn color="primary" block @click="handleSearch" class="mt-1">
                            Search
                        </VBtn>
                    </VCol>
                </VRow>
            </VCardText>
        </VCard>

        <!-- Data Table -->
        <VCard>
            <VDataTable :headers="headers" :items="templates" :loading="loading" :items-per-page="itemsPerPage"
                :page="page" :items-length="totalItems" @update:page="page = $event; fetchTemplates()"
                @update:items-per-page="itemsPerPage = $event; fetchTemplates()">

                <template #item.name="{ item }">
                    <span class="font-weight-medium">{{ item.name }}</span>
                </template>

                <template #item.slug="{ item }">
                    <VChip size="small" variant="tonal" class="font-monospace">
                        {{ item.slug }}
                    </VChip>
                </template>

                <template #item.created_at="{ item }">
                    <span>
                        {{ new Date(item.created_at).toLocaleDateString() }}
                    </span>
                </template>

                <template #item.actions="{ item }">
                    <VBtn icon="tabler-language" variant="text" size="small" color="primary"
                        :to="`/templates/notification/${item.id}/manage`" title="Manage Languages" />
                    <VBtn icon="tabler-edit" variant="text" size="small" color="warning" @click="openEditDialog(item)"
                        title="Edit Template" />
                    <VBtn icon="tabler-trash" variant="text" size="small" color="error" @click="handleDelete(item.id)"
                        title="Delete Template" />
                </template>
            </VDataTable>
        </VCard>

        <!-- Add/Edit Dialog -->
        <VDialog v-model="isDialogVisible" max-width="500px">
            <VCard>
                <VCardTitle class="pa-6 border-b d-flex justify-space-between align-center">
                    <span class="text-h6">{{ dialogMode === 'add' ? 'Create New Template' : 'Edit Template' }}</span>
                    <VBtn icon="tabler-x" variant="text" size="small" @click="isDialogVisible = false" />
                </VCardTitle>
                <VCardText class="pa-6">
                    <VForm ref="formRef" @submit.prevent="submitForm">
                        <VRow>
                            <VCol cols="12">
                                <VTextField v-model="form.name" label="Template Name"
                                    placeholder="e.g. User Registration" :rules="[rules.required]" required />
                            </VCol>

                            <VCol cols="12">
                                <VTextField v-model="form.slug" label="Slug (Optional)"
                                    placeholder="e.g. user_registration" class="font-monospace"
                                    hint="Auto-generated if left blank." />
                            </VCol>
                        </VRow>
                    </VForm>
                </VCardText>
                <VCardActions class="pa-6 border-t font-weight-bold">
                    <VSpacer />
                    <VBtn color="secondary" variant="outlined" @click="isDialogVisible = false">Cancel</VBtn>
                    <VBtn color="primary" variant="elevated" :loading="isSubmitting" @click="submitForm">
                        {{ dialogMode === 'add' ? 'Create Template' : 'Save Changes' }}
                    </VBtn>
                </VCardActions>
            </VCard>
        </VDialog>
    </div>
</template>
