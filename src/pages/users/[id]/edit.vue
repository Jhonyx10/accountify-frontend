<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

definePage({
  meta: {
    layout: 'default',
    title: 'Edit User',
  },
})

const router = useRouter()
const route = useRoute()

const form = ref({
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
  role: null,
  is_active: true,
})

const loadingForm = ref(true)
const loadingSubmit = ref(false)
const roles = ref(['Administrator', 'Manager', 'Staff']) // Mock roles

const rules = {
  required: (value: any) => !!value || 'Required.',
  email: (value: string) => {
    const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\])|(([a-z\-0-9]+\.)+[a-z]{2,}))$/i

    return pattern.test(value) || 'Invalid e-mail.'
  },
  matchPassword: (value: string) => {
    if (!form.value.password)
      return true

    return value === form.value.password || 'Passwords must match.'
  },
}

const formRef = ref()

const fetchUserData = async () => {
  try {
    loadingForm.value = true

    const userId = route.params.id

    // TODO: Replace with actual API call fetching user ID
    await new Promise(resolve => setTimeout(resolve, 500))

    // Mock data population
    form.value = {
      name: 'Admin User',
      email: 'admin@example.com',
      password: '', // Leave blank when editing unless changing
      password_confirmation: '',
      role: 'Administrator',
      is_active: true,
    }
  }
  catch (error) {
    console.error('Error fetching user data for editing:', error)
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
      // TODO: Replace with actual API call
      console.log('Submitting edit:', form.value, 'User ID:', route.params.id)

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))

      // Navigate back to users list
      router.push('/users')
    }
    catch (error) {
      console.error('Error updating user:', error)
    }
    finally {
      loadingSubmit.value = false
    }
  }
}

onMounted(() => {
  fetchUserData()
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Edit User
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Update staff member details
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/users"
      >
        Back to Users
      </VBtn>
    </div>

    <!-- Form skeleton when loading -->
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

    <!-- Form Card -->
    <VCard v-else>
      <VCardText>
        <VForm
          ref="formRef"
          @submit.prevent="submitForm"
        >
          <VRow>
            <!-- User Details -->
            <VCol cols="12">
              <h6 class="text-h6 mb-3">
                User Details
              </h6>
            </VCol>

            <VCol
              cols="12"
              md="6"
            >
              <VTextField
                v-model="form.name"
                label="Full Name"
                placeholder="John Doe"
                :rules="[rules.required]"
                required
              />
            </VCol>

            <VCol
              cols="12"
              md="6"
            >
              <VTextField
                v-model="form.email"
                label="Email Address"
                placeholder="john@example.com"
                type="email"
                :rules="[rules.required, rules.email]"
                required
              />
            </VCol>

            <VCol
              cols="12"
              md="6"
            >
              <VSelect
                v-model="form.role"
                :items="roles"
                label="Assigned Role"
                placeholder="Select a role"
                :rules="[rules.required]"
                required
              />
            </VCol>

            <VCol
              cols="12"
              md="6"
            >
              <VSwitch
                v-model="form.is_active"
                label="Account Active"
                color="primary"
                inset
              />
            </VCol>

            <!-- Password -->
            <VCol cols="12">
              <VDivider class="my-3" />
              <h6 class="text-h6 mb-1">
                Security
              </h6>
              <p class="text-body-2 text-medium-emphasis mb-3">
                Leave blank if you don't want to change the password.
              </p>
            </VCol>

            <VCol
              cols="12"
              md="6"
            >
              <VTextField
                v-model="form.password"
                label="New Password"
                type="password"
              />
            </VCol>

            <VCol
              cols="12"
              md="6"
            >
              <VTextField
                v-model="form.password_confirmation"
                label="Confirm New Password"
                type="password"
                :rules="[rules.matchPassword]"
              />
            </VCol>

            <!-- Submit Button -->
            <VCol
              cols="12"
              class="d-flex gap-4 mt-4"
            >
              <VBtn
                type="submit"
                color="primary"
                :loading="loadingSubmit"
              >
                Update User
              </VBtn>
              <VBtn
                color="secondary"
                variant="tonal"
                to="/users"
              >
                Cancel
              </VBtn>
            </VCol>
          </VRow>
        </VForm>
      </VCardText>
    </VCard>
  </div>
</template>
