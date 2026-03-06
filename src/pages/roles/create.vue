<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

definePage({
  meta: {
    layout: 'default',
    title: 'Create Role',
  },
})

const router = useRouter()

const form = ref({
  name: '',
})

const loading = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
}

// Mock permissions structure based on standard SaaS modules
const modules = ref([
  {
    name: 'Dashboard',
    permissions: [
      { id: 'view_dashboard', label: 'View Analytics', value: false },
    ],
  },
  {
    name: 'Users',
    permissions: [
      { id: 'view_users', label: 'List Users', value: false },
      { id: 'create_users', label: 'Create User', value: false },
      { id: 'edit_users', label: 'Edit User', value: false },
      { id: 'delete_users', label: 'Delete User', value: false },
    ],
  },
  {
    name: 'Roles',
    permissions: [
      { id: 'view_roles', label: 'List Roles', value: false },
      { id: 'create_roles', label: 'Create Role', value: false },
      { id: 'edit_roles', label: 'Edit Role', value: false },
      { id: 'delete_roles', label: 'Delete Role', value: false },
    ],
  },
  {
    name: 'Customers',
    permissions: [
      { id: 'view_customers', label: 'List Customers', value: false },
      { id: 'create_customers', label: 'Create Customer', value: false },
      { id: 'edit_customers', label: 'Edit Customer', value: false },
      { id: 'delete_customers', label: 'Delete Customer', value: false },
    ],
  },
  {
    name: 'Invoices',
    permissions: [
      { id: 'view_invoices', label: 'List Invoices', value: false },
      { id: 'create_invoices', label: 'Create Invoice', value: false },
      { id: 'edit_invoices', label: 'Edit Invoice', value: false },
      { id: 'delete_invoices', label: 'Delete Invoice', value: false },
      { id: 'send_invoices', label: 'Send Invoice', value: false },
    ],
  },
])

// Toggle entire module
const toggleModule = (moduleIndex: number, val: boolean | null) => {
  if (val === null)
    return
  modules.value[moduleIndex].permissions.forEach(p => p.value = val)
}

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    loading.value = true
    try {
      const selectedPermissions = modules.value
        .flatMap(m => m.permissions)
        .filter(p => p.value)
        .map(p => p.id)

      const payload = {
        name: form.value.name,
        permissions: selectedPermissions,
      }

      // TODO: Replace with actual API call
      console.log('Submitting role payload:', payload)

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))

      // Navigate back to list
      router.push('/roles')
    }
    catch (error) {
      console.error('Error creating role:', error)
    }
    finally {
      loading.value = false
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
          Create Role
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Define a new role and assign its capabilities
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/roles"
      >
        Back to Roles
      </VBtn>
    </div>

    <!-- Form -->
    <VForm
      ref="formRef"
      @submit.prevent="submitForm"
    >
      <VRow>
        <VCol
          cols="12"
          md="4"
        >
          <VCard class="mb-6 h-100">
            <VCardText>
              <h6 class="text-h6 mb-3">
                Role Details
              </h6>
              <VTextField
                v-model="form.name"
                label="Role Name"
                placeholder="e.g. Accountant"
                persistent-placeholder
                :rules="[rules.required]"
                required
              />

              <VDivider class="my-6" />

              <p class="text-body-2 text-medium-emphasis">
                Define the name of the role representing a group of access permissions across the system.
              </p>
            </VCardText>
          </VCard>
        </VCol>

        <VCol
          cols="12"
          md="8"
        >
          <VCard>
            <VCardHeader>
              <VCardTitle>Permissions Map</VCardTitle>
            </VCardHeader>
            <VDivider />
            <VCardText>
              <VRow
                v-for="(module, i) in modules"
                :key="i"
                class="mb-4"
              >
                <VCol
                  cols="12"
                  sm="3"
                  class="d-flex align-center"
                >
                  <span class="text-subtitle-1 font-weight-bold">{{ module.name }}</span>
                </VCol>
                <VCol
                  cols="12"
                  sm="9"
                >
                  <div class="d-flex flex-wrap gap-4">
                    <VCheckbox
                      v-for="(permission, j) in module.permissions"
                      :key="j"
                      v-model="permission.value"
                      :label="permission.label"
                      color="primary"
                      hide-details
                      density="compact"
                    />
                  </div>
                </VCol>
                <VCol cols="12">
                  <VDivider
                    v-if="i < modules.length - 1"
                    class="mt-4"
                  />
                </VCol>
              </VRow>

              <div class="mt-6 d-flex gap-4">
                <VBtn
                  type="submit"
                  color="primary"
                  :loading="loading"
                >
                  Create Role
                </VBtn>
                <VBtn
                  color="secondary"
                  variant="tonal"
                  to="/roles"
                >
                  Cancel
                </VBtn>
              </div>
            </VCardText>
          </VCard>
        </VCol>
      </VRow>
    </VForm>
  </div>
</template>
