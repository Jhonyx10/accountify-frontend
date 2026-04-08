<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'

definePage({
  meta: {
    title: 'Categories',
  },
})

const loading = ref(false)
const search = ref('')
const categories = ref<any[]>([])

const fetchCategories = async () => {
  loading.value = true
  try {
    const response = await $api('/api/categories')
    if (response.success) {
      categories.value = response.data
    }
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
  { title: 'Description', key: 'description' },
  { title: 'Actions', key: 'actions', sortable: false, align: 'center' as const },
]

const resolveTypeColor = (type: string) => {
  switch (type) {
    case 'Income': return 'success'
    case 'Expense': return 'error'
    case 'Product': return 'info'
    default: return 'secondary'
  }
}

const openCreateDialog = () => {
  alert('Open Create Category Dialog')
}

const editCategory = (item: any) => {
  alert(`Edit Category: ${item.name}`)
}

const deleteCategory = (item: any) => {
  if (confirm(`Are you sure you want to delete ${item.name}?`)) {
    // CRUD not required as per latest instructions
    console.log('Delete category:', item.id)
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
      <VBtn color="primary" prepend-icon="tabler-plus" @click="openCreateDialog">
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
        <template #item.actions="{ item }">
          <IconBtn @click="editCategory(item)">
            <VIcon icon="tabler-edit" />
          </IconBtn>
          <IconBtn color="error" @click="deleteCategory(item)">
            <VIcon icon="tabler-trash" />
          </IconBtn>
        </template>
      </VDataTable>
    </VCard>
  </div>
</template>
