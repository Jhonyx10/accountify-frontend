<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'
import { useModulePermission } from '@/plugins/casl/index'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'

definePage({
  meta: {
    title: 'Notification Templates',
  },
})

const { canManage } = useModulePermission()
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

const isMessageDialogVisible = ref(false)
const messageContent = ref('')
const messageTitle = ref('')
const messageColor = ref('success')
const messageIcon = ref('tabler-check')

const showMessage = (title: string, message: string, color = 'success', icon = 'tabler-check') => {
  messageTitle.value = title
  messageContent.value = message
  messageColor.value = color
  messageIcon.value = icon
  isMessageDialogVisible.value = true
}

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

  try {
    const query = new URLSearchParams({
      page: page.value.toString(),
      per_page: itemsPerPage.value.toString(),
    })

    if (search.value)
      query.append('search', search.value)

    const response = await $api(`/notification-templates?${query.toString()}`)

    if (response.data) {
      templates.value = response.data
      totalItems.value = response.meta?.total || response.data.length
    }
    else {
      templates.value = []
      totalItems.value = 0
    }
  }
  catch (err: any) {
    console.error('Failed to fetch templates:', err)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchTemplates()
})

let searchTimeout: ReturnType<typeof setTimeout>

const handleSearchInput = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    page.value = 1
    fetchTemplates()
  }, 1500)
}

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
      }
      else {
        await $api(`/notification-templates/${form.value.id}`, {
          method: 'PUT',
          body: payload,
        })
      }

      isDialogVisible.value = false
      fetchTemplates()
    }
    catch (error: any) {
      console.error('Submission error', error)
      showMessage('Error', error?.response?._data?.message || 'Failed to save template', 'error', 'tabler-alert-circle')
    }
    finally {
      isSubmitting.value = false
    }
  }
}

// Delete Confirmation Dialog State
const isDeleteDialogVisible = ref(false)
const itemToDelete = ref<number | null>(null)

const confirmDelete = (id: number) => {
  itemToDelete.value = id
  isDeleteDialogVisible.value = true
}

const handleDelete = async (confirmed: boolean) => {
  if (confirmed && itemToDelete.value) {
    try {
      await $api(`/notification-templates/${itemToDelete.value}`, { method: 'DELETE' })
      fetchTemplates()
    }
    catch (error: any) {
      console.error('Delete error', error)
      showMessage('Error', error?.response?._data?.message || 'Failed to delete template', 'error', 'tabler-alert-circle')
    }
    finally {
      itemToDelete.value = null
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
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        :disabled="!canManage('notification templates')"
        @click="openAddDialog"
      >
        Add Template
      </VBtn>
    </div>

    <!-- Filters -->
    <VCard class="mb-6">
      <VCardText>
        <VRow>
          <VCol
            cols="12"
            md="6"
          >
            <VTextField
              v-model="search"
              placeholder="Search templates by name or slug..."
              prepend-inner-icon="tabler-search"
              clearable
              hide-details
              @update:model-value="handleSearchInput"
              @click:clear="handleSearch"
            />
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Data Table -->
    <VCard>
      <VDataTable
        :headers="headers"
        :items="templates"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchTemplates()"
        @update:items-per-page="itemsPerPage = $event; fetchTemplates()"
      >
        <template #item.name="{ item }">
          <span class="font-weight-medium">{{ item.name }}</span>
        </template>

        <template #item.slug="{ item }">
          <VChip
            size="small"
            variant="tonal"
            class="font-monospace"
          >
            {{ item.slug }}
          </VChip>
        </template>

        <template #item.created_at="{ item }">
          <span>
            {{ new Date(item.created_at).toLocaleDateString() }}
          </span>
        </template>

        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-language"
            variant="text"
            size="small"
            color="primary"
            :to="`/templates/notification/${item.id}/manage`"
            title="Manage Languages"
          />
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            title="Edit Template"
            :disabled="!canManage('notification templates')"
            @click="openEditDialog(item)"
          />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            title="Delete Template"
            :disabled="!canManage('notification templates')"
            @click="confirmDelete(item.id)"
          />
        </template>
      </VDataTable>
    </VCard>

    <!-- Add/Edit Dialog -->
    <VDialog
      v-model="isDialogVisible"
      max-width="500px"
    >
      <VCard>
        <VCardTitle class="pa-6 border-b d-flex justify-space-between align-center">
          <span class="text-h6">{{ dialogMode === 'add' ? 'Create New Template' : 'Edit Template' }}</span>
          <VBtn
            icon="tabler-x"
            variant="text"
            size="small"
            @click="isDialogVisible = false"
          />
        </VCardTitle>
        <VCardText class="pa-6">
          <VForm
            ref="formRef"
            @submit.prevent="submitForm"
          >
            <VRow>
              <VCol cols="12">
                <VTextField
                  v-model="form.name"
                  label="Template Name"
                  placeholder="e.g. User Registration"
                  :rules="[rules.required]"
                  required
                />
              </VCol>

              <VCol cols="12">
                <VTextField
                  v-model="form.slug"
                  label="Slug (Optional)"
                  placeholder="e.g. user_registration"
                  class="font-monospace"
                  hint="Auto-generated if left blank."
                />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
        <VCardActions class="pa-6 border-t font-weight-bold">
          <VSpacer />
          <VBtn
            color="secondary"
            variant="outlined"
            @click="isDialogVisible = false"
          >
            Cancel
          </VBtn>
          <VBtn
            color="primary"
            variant="elevated"
            :loading="isSubmitting"
            @click="submitForm"
          >
            {{ dialogMode === 'add' ? 'Create Template' : 'Save Changes' }}
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Delete Confirmation Dialog -->
    <ConfirmDialog
      v-model:is-dialog-visible="isDeleteDialogVisible"
      confirmation-question="Are you sure you want to delete this notification template?"
      @confirm="handleDelete"
    />

    <!-- Message Dialog -->
    <MessageDialog
      v-model:is-dialog-visible="isMessageDialogVisible"
      :title="messageTitle"
      :message="messageContent"
      :color="messageColor"
      :icon="messageIcon"
    />
  </div>
</template>
