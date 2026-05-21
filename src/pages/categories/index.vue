<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'
import { useModulePermission } from '@/plugins/casl/index'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'
import { useSnackbar } from '@/composables/useSnackbar'

const { showSnackbar } = useSnackbar()

definePage({
  meta: {
    title: 'Categories',
  },
})

const { canManage } = useModulePermission()
interface Category {
  id: number
  name: string
  type: string
  color: string
}

const loading = ref(false)
const search = ref('')
const categories = ref<any[]>([])

const fetchCategories = async () => {
  loading.value = true
  try {
    const response = await $api('/categories')
    if (response.success)
      categories.value = response.data
  }
  catch (error) {
    console.error('Error fetching categories:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCategories()
})

const headers = [
  { title: 'Name', key: 'name', sortable: true },
  { title: 'Type', key: 'type', sortable: true },
  { title: 'Color', key: 'color', sortable: false },
  { title: 'Actions', key: 'actions', sortable: false, align: 'center' as const },
]

const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const isDialogVisible = ref(false)
const isEditing = ref(false)
const saving = ref(false)
const formData = ref<Category>({ id: 0, name: '', type: 'Product', color: '#fc544b' })
const formRef = ref()
const isDeleteDialogVisible = ref(false)
const categoryToDelete = ref<Category | null>(null)
const typeOptions = ['Income', 'Expense', 'Product', 'Service']

const handleSearch = () => {
  page.value = 1
  fetchCategories()
}

const openCreateDialog = () => {
  isEditing.value = false
  formData.value = {
    id: 0,
    name: '',
    type: 'Product',
    color: '#fc544b',
  }
  isDialogVisible.value = true
}

const editCategory = (item: Category) => {
  isEditing.value = true
  formData.value = { ...item }
  isDialogVisible.value = true
}

const saveCategory = async () => {
  const { valid } = await formRef.value.validate()
  if (!valid)
    return

  try {
    saving.value = true
    if (isEditing.value) {
      await $api(`/product-categories/${formData.value.id}`, { method: 'PUT', body: formData.value })
      showSnackbar('Category updated successfully!')
    }
    else {
      await $api('/product-categories', { method: 'POST', body: formData.value })
      showSnackbar('Category created successfully!')
    }

    isDialogVisible.value = false
    fetchCategories()
  }
  catch (err) {
    console.error('Error saving category:', err)
  }
  finally {
    saving.value = false
  }
}

const deleteCategory = (item: Category) => {
  categoryToDelete.value = item
  isDeleteDialogVisible.value = true
}

const confirmDelete = async (confirmed: boolean) => {
  if (confirmed && categoryToDelete.value) {
    try {
      await $api(`/product-categories/${categoryToDelete.value.id}`, { method: 'DELETE' })
      showSnackbar('Category deleted successfully!')
      fetchCategories()

    }
    catch (err) {
      console.error('Error deleting category:', err)
    }
  }
}

const resolveTypeColor = (type: string) => {
  switch (type) {
    case 'Income': return 'success'
    case 'Expense': return 'error'
    case 'Product': return 'info'
    case 'Service': return 'warning'
    default: return 'secondary'
  }
}
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Categories
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Classify your income, expenses, and products.
        </p>
      </div>
      <VBtn color="primary" prepend-icon="tabler-plus" :disabled="!canManage('categories')" @click="openCreateDialog">
        Add Category
      </VBtn>
    </div>

    <VCard>
      <VCardText class="d-flex align-center justify-end">
        <div style="width: 300px;">
          <VTextField v-model="search" label="Search" variant="outlined" hide-details prepend-inner-icon="tabler-search"
            density="compact" />
        </div>
      </VCardText>

      <VDataTable :headers="headers" :items="categories" :search="search" :loading="loading" hover>
        <template #item.type="{ item }">
          <VChip :color="resolveTypeColor(item.type)" size="small">
            {{ item.type }}
          </VChip>
        </template>
        <template #item.color="{ item }">
          <div class="d-flex align-center gap-2">
            <span
              :style="{ backgroundColor: item.color, width: '16px', height: '16px', borderRadius: '50%', display: 'inline-block' }" />
            {{ item.color }}
          </div>
        </template>
        <template #item.actions="{ item }">
          <IconBtn :disabled="!canManage('categories')" @click="editCategory(item)">
            <VIcon icon="tabler-edit" />
          </IconBtn>
          <IconBtn color="error" :disabled="!canManage('categories')" @click="deleteCategory(item)">
            <VIcon icon="tabler-trash" />
          </IconBtn>
        </template>
      </VDataTable>
    </VCard>

    <!-- Create/Edit Dialog -->
    <VDialog v-model="isDialogVisible" max-width="500">
      <VCard :title="isEditing ? 'Edit Category' : 'Add Category'">
        <VCardText>
          <VForm ref="formRef" @submit.prevent="saveCategory">
            <VRow>
              <VCol cols="12">
                <VTextField v-model="formData.name" label="Name" :rules="[v => !!v || 'Name is required']" required />
              </VCol>
              <VCol cols="12">
                <VSelect v-model="formData.type" :items="typeOptions" label="Type"
                  :rules="[v => !!v || 'Type is required']" required />
              </VCol>
              <VCol cols="12">
                <VTextField v-model="formData.color" label="Color" type="color"
                  :rules="[v => !!v || 'Color is required']" required />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
        <VCardActions>
          <VSpacer />
          <VBtn color="secondary" variant="text" @click="isDialogVisible = false">
            Cancel
          </VBtn>
          <VBtn color="primary" variant="elevated" :loading="saving" @click="saveCategory">
            Save
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <ConfirmDialog v-model:is-dialog-visible="isDeleteDialogVisible"
      :confirmation-question="`Are you sure you want to delete ${categoryToDelete?.name}?`" @confirm="confirmDelete" />
  </div>
</template>
