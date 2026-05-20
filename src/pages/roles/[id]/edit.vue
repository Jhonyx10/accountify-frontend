<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Role',
  },
})

const router = useRouter()
const route = useRoute()

const form = ref({
  name: '',
})

const loadingForm = ref(true)
const loadingSubmit = ref(false)
const formRef = ref()

const rules = {
  required: (value: any) => !!value || 'Required.',
}

interface Permission {
  id: string
  label: string
  value: boolean
}

interface Module {
  name: string
  permissions: Permission[]
}

const modules = ref<Module[]>([])

const fetchRoleData = async () => {
  try {
    loadingForm.value = true

    const roleId = route.params.id

    // 1. Fetch all permissions first
    const permissionsResponse = await $api('/permissions/all')
    const allPermissions = permissionsResponse.data

    // 2. Fetch role data
    const roleResponse = await $api(`/roles/${roleId}`)
    const roleData = roleResponse.data

    form.value.name = roleData.name

    const rolePermissionNames = roleData.permissions.map((p: any) => p.name)

    // 3. Group and map
    const groups: Record<string, Permission[]> = {}

    allPermissions.forEach((p: any) => {
      const parts = p.name.split(' ')
      const action = parts[0]
      const moduleName = parts.slice(1).join(' ') || 'General'

      if (!groups[moduleName])
        groups[moduleName] = []

      groups[moduleName].push({
        id: p.name,
        label: action.charAt(0).toUpperCase() + action.slice(1),
        value: rolePermissionNames.includes(p.name),
      })
    })

    modules.value = Object.keys(groups).map(name => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      permissions: groups[name],
    }))
  }
  catch (error) {
    console.error('Error fetching role data for editing:', error)
  }
  finally {
    loadingForm.value = false
  }
}

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    loadingSubmit.value = true
    try {
      const selectedPermissions = modules.value
        .flatMap(m => m.permissions)
        .filter(p => p.value)
        .map(p => p.id)

      const payload = {
        name: form.value.name,
        permissions: selectedPermissions,
      }

      await $api(`/roles/${route.params.id}`, {
        method: 'PUT',
        body: payload,
      })

      // Navigate back to list
      router.push('/roles')
    }
    catch (error) {
      console.error('Error updating role:', error)
    }
    finally {
      loadingSubmit.value = false
    }
  }
}

onMounted(() => {
  fetchRoleData()
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Edit Role
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Update the role name or alter assigned capabilities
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

    <!-- Loading Skeleton -->
    <VRow v-if="loadingForm">
      <VCol
        cols="12"
        class="text-center"
      >
        <VProgressCircular
          indeterminate
          color="primary"
        />
      </VCol>
    </VRow>

    <!-- Form -->
    <VForm
      v-else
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
                  :loading="loadingSubmit"
                >
                  Update Role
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
