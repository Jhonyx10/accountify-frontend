<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'
import { useApi } from '@/composables/useApi'
import { useModulePermission } from '@/plugins/casl/index'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'

definePage({
  meta: {
    title: 'Units',
  },
})

const { canManage } = useModulePermission()
interface Unit {
  id: number
  name: string
}

const loading = ref(false)
const search = ref('')
const units = ref<Unit[]>([])
const page = ref(1)
const itemsPerPage = ref(15)
const totalItems = ref(0)

const isDialogVisible = ref(false)
const formRef = ref()
const isEditing = ref(false)
const saving = ref(false)

const formData = ref({
  id: 0,
  name: '',
})

const isDeleteDialogVisible = ref(false)
const unitToDelete = ref<Unit | null>(null)

const headers = [
  { title: 'Unit Name', key: 'name', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false, align: 'center' as const },
]

const fetchUnits = async () => {
  try {
    loading.value = true

    const { data } = await useApi(`/product-units?page=${page.value}&per_page=${itemsPerPage.value}&search=${search.value}`).get().json()

    if (data.value) {
      units.value = data.value.data || []
      totalItems.value = data.value.meta?.total || 0
    }
  }
  catch (err) {
    console.error('Error fetching units:', err)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchUnits()
})

const handleSearch = () => {
  page.value = 1
  fetchUnits()
}

const openCreateDialog = () => {
  isEditing.value = false
  formData.value = {
    id: 0,
    name: '',
  }
  isDialogVisible.value = true
}

const editUnit = (item: Unit) => {
  isEditing.value = true
  formData.value = { ...item }
  isDialogVisible.value = true
}

const saveUnit = async () => {
  const { valid } = await formRef.value.validate()
  if (!valid)
    return

  try {
    saving.value = true
    if (isEditing.value)
      await useApi(`/product-units/${formData.value.id}`).put(formData.value)
    else
      await useApi('/product-units').post(formData.value)

    isDialogVisible.value = false
    fetchUnits()
  }
  catch (err) {
    console.error('Error saving unit:', err)
  }
  finally {
    saving.value = false
  }
}

const deleteUnit = (item: Unit) => {
  unitToDelete.value = item
  isDeleteDialogVisible.value = true
}

const confirmDelete = async (confirmed: boolean) => {
  if (confirmed && unitToDelete.value) {
    try {
      await $api(`/product-units/${unitToDelete.value.id}`, { method: 'DELETE' })
      fetchUnits()
    }
    catch (err) {
      console.error('Error deleting unit:', err)
    }
  }
}
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Units of Measurement
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage measurement units for your products and services.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        :disabled="!canManage('units')"
        @click="openCreateDialog"
      >
        Add Unit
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
            clearable
            @keyup.enter="handleSearch"
            @click:clear="handleSearch"
          />
        </div>
      </VCardText>

      <VDataTableServer
        v-model:items-per-page="itemsPerPage"
        v-model:page="page"
        :headers="headers"
        :items="units"
        :items-length="totalItems"
        :loading="loading"
        hover
        @update:options="fetchUnits"
      >
        <template #item.actions="{ item }">
          <IconBtn
            :disabled="!canManage('units')"
            @click="editUnit(item)"
          >
            <VIcon icon="tabler-edit" />
          </IconBtn>
          <IconBtn
            color="error"
            :disabled="!canManage('units')"
            @click="deleteUnit(item)"
          >
            <VIcon icon="tabler-trash" />
          </IconBtn>
        </template>
      </VDataTableServer>
    </VCard>

    <!-- Create/Edit Dialog -->
    <VDialog
      v-model="isDialogVisible"
      max-width="500"
    >
      <VCard :title="isEditing ? 'Edit Unit' : 'Add Unit'">
        <VCardText>
          <VForm
            ref="formRef"
            @submit.prevent="saveUnit"
          >
            <VRow>
              <VCol cols="12">
                <VTextField
                  v-model="formData.name"
                  label="Name"
                  :rules="[v => !!v || 'Name is required']"
                  required
                />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
        <VCardActions>
          <VSpacer />
          <VBtn
            color="secondary"
            variant="text"
            @click="isDialogVisible = false"
          >
            Cancel
          </VBtn>
          <VBtn
            color="primary"
            variant="elevated"
            :loading="saving"
            @click="saveUnit"
          >
            Save
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <ConfirmDialog
      v-model:is-dialog-visible="isDeleteDialogVisible"
      :confirmation-question="`Are you sure you want to delete ${unitToDelete?.name}?`"
      @confirm="confirmDelete"
    />
  </div>
</template>
