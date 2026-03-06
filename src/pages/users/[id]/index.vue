<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

definePage({
  meta: {
    layout: 'default',
    title: 'User Details',
  },
})

const route = useRoute()
const loading = ref(true)

interface User {
  id: number
  name: string
  email: string
  role: string
  is_active: boolean
  created_at: string
}

const user = ref<User | null>(null)

const fetchUserDetails = async () => {
  try {
    loading.value = true

    const userId = route.params.id

    // TODO: Replace with actual API call fetching user ID
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))

    // Mock data
    user.value = {
      id: Number(userId),
      name: 'Admin User',
      email: 'admin@example.com',
      role: 'Administrator',
      is_active: true,
      created_at: '2024-01-01',
    }
  }
  catch (error) {
    console.error('Error fetching user details:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchUserDetails()
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          User Details
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          View staff member information
        </p>
      </div>
      <div class="d-flex gap-4">
        <VBtn
          v-if="user"
          color="warning"
          variant="tonal"
          prepend-icon="tabler-edit"
          :to="`/users/${user.id}/edit`"
        >
          Edit
        </VBtn>
        <VBtn
          color="secondary"
          variant="tonal"
          prepend-icon="tabler-arrow-left"
          to="/users"
        >
          Back
        </VBtn>
      </div>
    </div>

    <!-- Content -->
    <VRow v-if="loading">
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

    <VRow v-else-if="user">
      <VCol
        cols="12"
        md="4"
      >
        <VCard>
          <VCardText class="text-center pt-8">
            <VAvatar
              size="120"
              color="primary"
              variant="tonal"
              class="mb-4"
            >
              <span class="text-h3 font-weight-bold text-primary">{{ user.name.charAt(0) }}</span>
            </VAvatar>

            <h3 class="text-h5 font-weight-bold mb-1">
              {{ user.name }}
            </h3>
            <p class="text-body-1 text-medium-emphasis mb-4">
              {{ user.role }}
            </p>

            <VChip
              :color="user.is_active ? 'success' : 'error'"
              size="small"
              class="text-uppercase"
            >
              {{ user.is_active ? 'Active' : 'Inactive' }}
            </VChip>
          </VCardText>
        </VCard>
      </VCol>

      <VCol
        cols="12"
        md="8"
      >
        <VCard>
          <VCardHeader>
            <VCardTitle>Account Information</VCardTitle>
          </VCardHeader>
          <VDivider />
          <VCardText>
            <VList lines="two">
              <VListItem>
                <template #prepend>
                  <VIcon
                    icon="tabler-user"
                    size="large"
                    color="primary"
                    class="me-3"
                  />
                </template>
                <VListItemTitle class="font-weight-medium mb-1">
                  Full Name
                </VListItemTitle>
                <VListItemSubtitle>{{ user.name }}</VListItemSubtitle>
              </VListItem>

              <VListItem>
                <template #prepend>
                  <VIcon
                    icon="tabler-mail"
                    size="large"
                    color="success"
                    class="me-3"
                  />
                </template>
                <VListItemTitle class="font-weight-medium mb-1">
                  Email Address
                </VListItemTitle>
                <VListItemSubtitle>{{ user.email }}</VListItemSubtitle>
              </VListItem>

              <VListItem>
                <template #prepend>
                  <VIcon
                    icon="tabler-calendar"
                    size="large"
                    color="info"
                    class="me-3"
                  />
                </template>
                <VListItemTitle class="font-weight-medium mb-1">
                  Joined Date
                </VListItemTitle>
                <VListItemSubtitle>{{ user.created_at }}</VListItemSubtitle>
              </VListItem>
            </VList>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <VRow v-else>
      <VCol cols="12">
        <VAlert
          color="error"
          variant="tonal"
          icon="tabler-alert-circle"
        >
          User not found.
        </VAlert>
      </VCol>
    </VRow>
  </div>
</template>
