<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'
import { useModulePermission } from '@/plugins/casl/index'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'

// Define route meta
definePage({
  meta: {
    title: 'Users',
  },
})

const { canManage } = useModulePermission()
interface User {
  id: number
  name: string
  email: string
  roles: any[]
  is_active: boolean
  created_at: string
}

const users = ref<User[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const isDeleteDialogVisible = ref(false)
const userToDelete = ref<number | null>(null)

// Table headers
const headers = [
  { title: 'Name', key: 'name', sortable: true },
  { title: 'Email', key: 'email', sortable: true },
  { title: 'Role', key: 'roles', sortable: true },
  { title: 'Status', key: 'is_active', sortable: true },
  { title: 'Joined Date', key: 'created_at', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch users
const fetchUsers = async () => {
  try {
    loading.value = true

    const response = await $api('/users')

    users.value = response.data
  }
  catch (error) {
    console.error('Error fetching users:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchUsers()
})

// Handle search
const handleSearch = () => {
  page.value = 1
  fetchUsers()
}

const handleDelete = (id: number) => {
  userToDelete.value = id
  isDeleteDialogVisible.value = true
}

const confirmDelete = async (confirmed: boolean) => {
  if (confirmed && userToDelete.value) {
    try {
      await $api(`/users/${userToDelete.value}`, { method: 'DELETE' })
      fetchUsers()
    }
    catch (error) {
      console.error('Delete user error:', error)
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
          Users
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage your company staff
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        to="/users/create"
        :disabled="!canManage('users')"
      >
        Add User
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
              placeholder="Search users..."
              prepend-inner-icon="tabler-search"
              clearable
              @keyup.enter="handleSearch"
              @click:clear="handleSearch"
            />
          </VCol>
          <VCol
            cols="12"
            md="2"
          >
            <VBtn
              color="primary"
              block
              @click="handleSearch"
            >
              Search
            </VBtn>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Data Table -->
    <VCard>
      <VDataTable
        :headers="headers"
        :items="users"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchUsers()"
        @update:items-per-page="itemsPerPage = $event; fetchUsers()"
      >
        <template #item.roles="{ item }">
          <div class="d-flex flex-wrap gap-2">
            <VChip
              v-for="role in item.roles"
              :key="role.name || role"
              color="primary"
              size="small"
              variant="tonal"
              class="text-capitalize"
            >
              {{ typeof role === 'string' ? role : role.name }}
            </VChip>
          </div>
        </template>
        <template #item.is_active="{ item }">
          <VChip
            :color="item.is_active ? 'success' : 'error'"
            size="small"
            class="text-uppercase"
          >
            {{ item.is_active ? 'Active' : 'Inactive' }}
          </VChip>
        </template>

        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-eye"
            variant="text"
            size="small"
            color="info"
            :to="`/users/${item.id}`"
          />
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :to="`/users/${item.id}/edit`"
            :disabled="!canManage('users')"
          />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            :disabled="!canManage('users')"
            @click="handleDelete(item.id)"
          />
        </template>
      </VDataTable>
    </VCard>

    <ConfirmDialog
      v-model:is-dialog-visible="isDeleteDialogVisible"
      confirmation-question="Are you sure you want to delete this user?"
      @confirm="confirmDelete"
    />
  </div>
</template>
