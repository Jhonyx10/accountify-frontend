<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useModulePermission } from '@/plugins/casl/index'

definePage({
  meta: {
    title: 'Contract Types',
  },
})

const { canManage } = useModulePermission()
const loading = ref(false)
const search = ref('')

const contractTypes = ref<any[]>([])
const isDialogVisible = ref(false)
const isDeleteDialogOpen = ref(false)
const editedItem = ref<any>(null)
const itemToDelete = ref<any>(null)

const form = ref({
  name: '',
})

const headers = [
  { title: 'Type Name', key: 'name', sortable: true, width: '40%' },
  { title: 'Contracts Count', key: 'contracts_count', align: 'center' as const, width: '20%' },
  { title: 'Actions', key: 'actions', sortable: false, align: 'center' as const, width: '150px' },
]

const fetchContractTypes = async () => {
  loading.value = true
  try {
    const res = await $api('/contract-types')

    contractTypes.value = res.data || res
  }
  catch (err) {
    console.error(err)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchContractTypes()
})

const openCreateDialog = () => {
  editedItem.value = null
  form.value = { name: '' }
  isDialogVisible.value = true
}

const editType = (item: any) => {
  editedItem.value = item
  form.value = { name: item.name }
  isDialogVisible.value = true
}

const confirmDelete = (item: any) => {
  itemToDelete.value = item
  isDeleteDialogOpen.value = true
}

const saveType = async () => {
  try {
    if (editedItem.value) {
      await $api(`/contract-types/${editedItem.value.id}`, {
        method: 'PUT',
        body: form.value,
      })
    }
    else {
      await $api('/contract-types', {
        method: 'POST',
        body: form.value,
      })
    }
    isDialogVisible.value = false
    fetchContractTypes()
  }
  catch (err) {
    console.error(err)
  }
}

const deleteType = async () => {
  if (!itemToDelete.value)
    return
  try {
    await $api(`/contract-types/${itemToDelete.value.id}`, { method: 'DELETE' })
    isDeleteDialogOpen.value = false
    fetchContractTypes()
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
          Contract Types
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage your legal document templates and types.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        :disabled="!canManage('contract type')"
        @click="openCreateDialog"
      >
        Add Type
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
        :items="contractTypes"
        :search="search"
        :loading="loading"
        hover
      >
        <template #item.contracts_count="{ item }">
          <VChip
            size="small"
            color="info"
            variant="tonal"
          >
            {{ item.contracts_count || 0 }} Contracts
          </VChip>
        </template>

        <template #item.actions="{ item }">
          <IconBtn
            :disabled="!canManage('contract types')"
            @click="editType(item)"
          >
            <VIcon icon="tabler-edit" />
          </IconBtn>
          <IconBtn
            color="error"
            :disabled="!canManage('contract types')"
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
      <VCard :title="editedItem ? 'Edit Contract Type' : 'Add Contract Type'">
        <VCardText>
          <VForm @submit.prevent="saveType">
            <VRow>
              <VCol cols="12">
                <VTextField
                  v-model="form.name"
                  label="Type Name"
                  placeholder="e.g. Service Agreement"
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
            @click="saveType"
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
          <p>You won't be able to revert this! If this type is assigned to any contract, those contracts might become unlinked or deleted depending on database constraints.</p>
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
            @click="deleteType"
          >
            Yes, delete it!
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>
