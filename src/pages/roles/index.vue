<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

import { $api } from '@/utils/api'
import { useModulePermission } from '@/plugins/casl/index'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'

// Compute filtered items for search

// Define route meta
definePage({
  meta: {
    title: 'Roles',
  },
})

const { canManage } = useModulePermission()
interface Role {
  id: number
  name: string
  permissions_count: number
  users_count: number
  created_at: string
}

const roles = ref<Role[]>([])
const loading = ref(true)
const search = ref('')
const isDeleteDialogVisible = ref(false)
const roleToDelete = ref<number | null>(null)

// Table headers
const headers = [
  { title: 'Role Name', key: 'name', sortable: true },
  { title: 'Permissions', key: 'permissions_count', sortable: true },
  { title: 'Users Assigned', key: 'users_count', sortable: true },
  { title: 'Created At', key: 'created_at', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch roles
const fetchRoles = async () => {
  try {
    loading.value = true

    const response = await $api('/roles')

    roles.value = response.data
  }
  catch (error) {
    console.error('Error fetching roles:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchRoles()
})

const confirmDelete = (id: number) => {
  roleToDelete.value = id
  isDeleteDialogVisible.value = true
}

const handleDelete = async (confirmed: boolean) => {
  if (confirmed && roleToDelete.value) {
    try {
      await $api(`/roles/${roleToDelete.value}`, { method: 'DELETE' })
      fetchRoles()
    }
    catch (error) {
      console.error('Error deleting role:', error)
    }
  }
}

const filteredRoles = computed(() => {
  if (!search.value)
    return roles.value
  const q = search.value.toLowerCase()

  return roles.value.filter(r => r.name.toLowerCase().includes(q))
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Roles
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage roles and permissions for your staff
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        to="/roles/create"
        :disabled="!canManage('roles')"
      >
        Add Role
      </VBtn>
    </div>

    <!-- Filters -->
    <VCard class="mb-6">
      <VCardText>
        <VRow>
          <VCol
            cols="12"
            md="4"
          >
            <VTextField
              v-model="search"
              placeholder="Search roles..."
              prepend-inner-icon="tabler-search"
              clearable
            />
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Data Table -->
    <VCard>
      <VDataTable
        :headers="headers"
        :items="filteredRoles"
        :loading="loading"
        :items-per-page="-1"
      >
        <template #bottom>
          <!-- Hide pagination for roles as there are usually very few -->
        </template>

        <template #item.created_at="{ item }">
          {{ new Date(item.created_at).toLocaleDateString() }}
        </template>

        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :to="`/roles/${item.id}/edit`"
            :disabled="!canManage('roles')"
          />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            :disabled="!canManage('roles')"
            @click="confirmDelete(item.id)"
          />
        </template>
      </VDataTable>
    </VCard>

    <ConfirmDialog
      v-model:is-dialog-visible="isDeleteDialogVisible"
      confirmation-question="Are you sure you want to delete this role?"
      @confirm="handleDelete"
    />
  </div>
</template>
