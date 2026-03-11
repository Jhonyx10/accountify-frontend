<script setup lang="ts">
import { ref } from 'vue'

definePage({
  meta: {
    title: 'Custom Fields',
  },
})

const loading = ref(false)
const search = ref('')

const customFields = ref([
  { id: 1, module: 'Customer', name: 'TIN Number', type: 'Text' },
  { id: 2, module: 'Invoice', name: 'Delivery Instructions', type: 'Textarea' },
  { id: 3, module: 'Vendor', name: 'Vendor Rating', type: 'Number' },
  { id: 4, module: 'Product', name: 'Expiry Date', type: 'Date' },
])

const headers = [
  { title: 'Module', key: 'module', sortable: true },
  { title: 'Field Name', key: 'name', sortable: true },
  { title: 'Type', key: 'type', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false, align: 'center' as const },
]

const resolveModuleColor = (module: string) => {
  switch (module) {
    case 'Customer': return 'primary'
    case 'Vendor': return 'info'
    case 'Invoice': return 'success'
    case 'Product': return 'warning'
    default: return 'secondary'
  }
}

const openCreateDialog = () => {
  alert('Open Create Custom Field Dialog')
}

const editField = (item: any) => {
  alert(`Edit Custom Field: ${item.name}`)
}

const deleteField = (item: any) => {
  if (confirm(`Are you sure you want to delete ${item.name}?`))
    customFields.value = customFields.value.filter(c => c.id !== item.id)
}
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Custom Fields
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Extend modules with custom data fields.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        @click="openCreateDialog"
      >
        Add Custom Field
      </VBtn>
    </div>

    <VCard>
      <VCardText class="d-flex align-center justify-end">
        <div style="width: 300px;">
          <VTextField
            v-model="search"
            label="Search"
            variant="outlined"
            hide-details
            prepend-inner-icon="tabler-search"
            density="compact"
          />
        </div>
      </VCardText>

      <VDataTable
        :headers="headers"
        :items="customFields"
        :search="search"
        :loading="loading"
        hover
      >
        <template #item.module="{ item }">
          <VChip
            :color="resolveModuleColor(item.module)"
            size="small"
          >
            {{ item.module }}
          </VChip>
        </template>
        <template #item.actions="{ item }">
          <IconBtn @click="editField(item)">
            <VIcon icon="tabler-edit" />
          </IconBtn>
          <IconBtn
            color="error"
            @click="deleteField(item)"
          >
            <VIcon icon="tabler-trash" />
          </IconBtn>
        </template>
      </VDataTable>
    </VCard>
  </div>
</template>
