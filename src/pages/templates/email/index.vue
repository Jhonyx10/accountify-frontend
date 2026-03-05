<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { $api } from '@/utils/api'

definePage({
    meta: {
        title: 'Email Templates',
    },
})

interface EmailTemplate {
    id: number
    name: string
    from: string | null
    slug: string
    created_at: string
}

const templates = ref<EmailTemplate[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)

const headers = [
    { title: 'Template Name', key: 'name', sortable: true },
    { title: 'Slug', key: 'slug', sortable: true },
    { title: 'From Name', key: 'from', sortable: true },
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
    from: '',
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
        const mockData: EmailTemplate[] = [
            { id: 1, name: 'Welcome Email', slug: 'welcome_email', from: 'System Support', created_at: '2026-03-01T10:00:00Z' },
            { id: 2, name: 'Password Reset', slug: 'password_reset', from: 'Security', created_at: '2026-03-02T14:30:00Z' },
            { id: 3, name: 'Invoice Generated', slug: 'invoice_generated', from: null, created_at: '2026-03-03T09:15:00Z' },
            { id: 4, name: 'Subscription Canceled', slug: 'subscription_canceled', from: null, created_at: '2026-03-04T11:20:00Z' }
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

const openEditDialog = (item: EmailTemplate) => {
    dialogMode.value = 'edit'
    form.value = {
        id: item.id,
        name: item.name,
        from: item.from || '',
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
                from: form.value.from || null,
                slug: form.value.slug || null,
            }

            if (dialogMode.value === 'add') {
                await $api('/email-templates', {
                    method: 'POST',
                    body: payload,
                })
            } else {
                await $api(`/email-templates/${form.value.id}`, {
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
    if (confirm('Are you sure you want to delete this email template?')) {
        try {
            await $api(`/email-templates/${id}`, { method: 'DELETE' })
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
                    Email Templates
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Manage system email templates.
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

                <template #item.from="{ item }">
                    <span v-if="item.from" class="text-medium-emphasis">{{ item.from }}</span>
                    <span v-else class="text-disabled italic">Default</span>
                </template>

                <template #item.created_at="{ item }">
                    <span>
                        {{ new Date(item.created_at).toLocaleDateString() }}
                    </span>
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
                                <VTextField v-model="form.name" label="Template Name" placeholder="e.g. Welcome Email"
                                    :rules="[rules.required]" required />
                            </VCol>

                            <VCol cols="12">
                                <VTextField v-model="form.slug" label="Slug (Optional)" placeholder="e.g. welcome_email"
                                    class="font-monospace" hint="Auto-generated if left blank." />
                            </VCol>

                            <VCol cols="12">
                                <VTextField v-model="form.from" label="From Name (Optional)"
                                    placeholder="e.g. Acme Support" hint="Overrides global default if provided." />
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
