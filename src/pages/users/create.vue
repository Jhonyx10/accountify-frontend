<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { $api } from '@/utils/api'

definePage({
  meta: {
    layout: 'default',
    title: 'Create User',
  },
})

const router = useRouter()

const form = ref({
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
  role: null,
  is_active: true,
})

const loading = ref(false)
const roles = ref<string[]>([])

const fetchRoles = async () => {
  try {
    const res = await $api('/roles')

    roles.value = res.data.map((r: any) => r.name)
  }
  catch (error) {
    console.error('Error fetching roles:', error)
  }
}

onMounted(() => {
  fetchRoles()
})

const rules = {
  required: (value: any) => !!value || 'Required.',
  email: (value: string) => {
    const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\])|(([a-z\-0-9]+\.)+[a-z]{2,}))$/i

    return pattern.test(value) || 'Invalid e-mail.'
  },
  matchPassword: (value: string) => value === form.value.password || 'Passwords must match.',
}

const formRef = ref()

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    loading.value = true
    try {
      await $api('/users', {
        method: 'POST',
        body: form.value,
      })

      router.push('/users')
    }
    catch (error) {
      console.error('Error creating user:', error)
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
          Create User
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Add a new staff member to your company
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

    <!-- Form Card -->
    <VCard>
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
              <h6 class="text-h6 mb-3">
                Security
              </h6>
            </VCol>

            <VCol
              cols="12"
              md="6"
            >
              <VTextField
                v-model="form.password"
                label="Password"
                type="password"
                :rules="[rules.required]"
                required
              />
            </VCol>

            <VCol
              cols="12"
              md="6"
            >
              <VTextField
                v-model="form.password_confirmation"
                label="Confirm Password"
                type="password"
                :rules="[rules.required, rules.matchPassword]"
                required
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
                :loading="loading"
              >
                Create User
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
