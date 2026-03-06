<script setup lang="ts">
import { onMounted, ref } from 'vue'

// Define route meta
definePage({
  meta: {
    title: 'Users',
  },
})

interface User {
  id: number
  name: string
  email: string
  role: string
  is_active: boolean
  created_at: string
}

const users = ref<User[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)

// Table headers
const headers = [
  { title: 'Name', key: 'name', sortable: true },
  { title: 'Email', key: 'email', sortable: true },
  { title: 'Role', key: 'role', sortable: true },
  { title: 'Status', key: 'is_active', sortable: true },
  { title: 'Joined Date', key: 'created_at', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch users
const fetchUsers = async () => {
  try {
    loading.value = true

    // TODO: Replace with actual API call

    // Mock data for now
    users.value = [
      {
        id: 1,
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'Administrator',
        is_active: true,
        created_at: '2024-01-01',
      },
      {
        id: 2,
        name: 'Manager User',
        email: 'manager@example.com',
        role: 'Manager',
        is_active: true,
        created_at: '2024-02-15',
      },
      {
        id: 3,
        name: 'Jane Doe',
        email: 'jane@example.com',
        role: 'Staff',
        is_active: false,
        created_at: '2024-03-10',
      },
    ]
    totalItems.value = 3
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

// Handle delete
const handleDelete = (id: number) => {
  if (confirm('Are you sure you want to delete this user?')) {
    // TODO: Implement delete API call
    console.log('Delete user:', id)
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
          />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            @click="handleDelete(item.id)"
          />
        </template>
      </VDataTable>
    </VCard>
  </div>
</template>
