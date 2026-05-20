<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useModulePermission } from '@/plugins/casl/index'

definePage({
  meta: {
    title: 'Custom Fields',
  },
})

const { canManage } = useModulePermission()
const loading = ref(false)
const search = ref('')

const customFields = ref([])
const isDialogVisible = ref(false)
const isDeleteDialogOpen = ref(false)
const editedItem = ref<any>(null)
const itemToDelete = ref<any>(null)

const form = ref({
  name: '',
  module: 'Product',
  type: 'Text',
})

const modules = ['Product', 'Customer', 'Vendor', 'Invoice', 'Bill', 'Proposal']
const types = ['Text', 'Number', 'Date', 'Textarea']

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

const fetchCustomFields = async () => {
  loading.value = true
  try {
    const res = await $api('/custom-fields')

    customFields.value = res.data || res // Handle both paginate or collection wrap
  }
  catch (err) {
    console.error(err)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCustomFields()
})

const openCreateDialog = () => {
  editedItem.value = null
  form.value = { name: '', module: 'Product', type: 'Text' }
  isDialogVisible.value = true
}

const editField = (item: any) => {
  editedItem.value = item
  form.value = { name: item.name, module: item.module, type: item.type }
  isDialogVisible.value = true
}

const confirmDelete = (item: any) => {
  itemToDelete.value = item
  isDeleteDialogOpen.value = true
}

const saveField = async () => {
  try {
    if (editedItem.value) {
      await $api(`/custom-fields/${editedItem.value.id}`, {
        method: 'PUT',
        body: form.value,
      })
    }
    else {
      await $api('/custom-fields', {
        method: 'POST',
        body: form.value,
      })
    }
    isDialogVisible.value = false
    fetchCustomFields()
  }
  catch (err) {
    console.error(err)
  }
}

const deleteField = async () => {
  if (!itemToDelete.value)
    return
  try {
    await $api(`/custom-fields/${itemToDelete.value.id}`, { method: 'DELETE' })
    isDeleteDialogOpen.value = false
    fetchCustomFields()
  }
  catch (err) {
    console.error(err)
  }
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
        :disabled="!canManage('custom fields')"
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
          <IconBtn
            :disabled="!canManage('custom fields')"
            @click="editField(item)"
          >
            <VIcon icon="tabler-edit" />
          </IconBtn>
          <IconBtn
            color="error"
            :disabled="!canManage('custom fields')"
            @click="confirmDelete(item)"
          >
            <VIcon icon="tabler-trash" />
          </IconBtn>
        </template>
      </VDataTable>
    </VCard>

    <!-- Create/Edit Dialog -->
    <VDialog
      v-model="isDialogVisible"
      max-width="500"
    >
      <VCard :title="editedItem ? 'Edit Custom Field' : 'Add Custom Field'">
        <VCardText>
          <VForm @submit.prevent="saveField">
            <VRow>
              <VCol cols="12">
                <VTextField
                  v-model="form.name"
                  label="Field Name"
                  required
                />
              </VCol>
              <VCol cols="12">
                <VSelect
                  v-model="form.module"
                  :items="modules"
                  label="Module"
                  required
                />
              </VCol>
              <VCol cols="12">
                <VSelect
                  v-model="form.type"
                  :items="types"
                  label="Field Type"
                  required
                />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
        <VCardText class="d-flex justify-end gap-3 flex-wrap">
          <VBtn
            color="secondary"
            variant="tonal"
            @click="isDialogVisible = false"
          >
            Cancel
          </VBtn>
          <VBtn
            color="primary"
            @click="saveField"
          >
            Save
          </VBtn>
        </VCardText>
      </VCard>
    </VDialog>

    <!-- Delete Dialog -->
    <VDialog
      v-model="isDeleteDialogOpen"
      max-width="400"
    >
      <VCard>
        <VCardText class="text-center pt-6">
          <VIcon
            icon="tabler-alert-circle"
            size="64"
            color="error"
            class="mb-4"
          />
          <h4 class="text-h5 mb-4">
            Are you sure?
          </h4>
          <p>You won't be able to revert this! All values associated with this custom field will be lost if not handled properly in the backend.</p>
        </VCardText>

        <VCardActions class="justify-center pb-6">
          <VBtn
            color="secondary"
            variant="tonal"
            @click="isDeleteDialogOpen = false"
          >
            Cancel
          </VBtn>
          <VBtn
            color="error"
            @click="deleteField"
          >
            Yes, delete it!
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>
