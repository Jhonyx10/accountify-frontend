<script setup lang="ts">
import { onMounted, ref } from 'vue'

// Compute filtered items for search
import { computed } from 'vue'

// Define route meta
definePage({
  meta: {
    title: 'Roles',
  },
})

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

    // TODO: Replace with actual API call

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))

    // Mock data for now
    roles.value = [
      {
        id: 1,
        name: 'Administrator',
        permissions_count: 120,
        users_count: 2,
        created_at: '2024-01-01',
      },
      {
        id: 2,
        name: 'Manager',
        permissions_count: 85,
        users_count: 5,
        created_at: '2024-02-15',
      },
      {
        id: 3,
        name: 'Staff',
        permissions_count: 30,
        users_count: 15,
        created_at: '2024-03-10',
      },
    ]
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

// Handle delete
const handleDelete = (id: number) => {
  if (confirm('Are you sure you want to delete this role?')) {
    // TODO: Implement delete API call
    console.log('Delete role:', id)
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

        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :to="`/roles/${item.id}/edit`"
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
