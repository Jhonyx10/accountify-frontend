<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'

definePage({
  meta: {
    title: 'Companies',
  },
})

interface Company {
  id: number
  name: string
  email: string
  contact: string
  status: string // e.g., 'Active', 'Inactive', 'Suspended'
  created_at: string
}

const companies = ref<Company[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)

const isConfirmDialogOpen = ref(false)
const confirmTitle = ref('')
const confirmMessage = ref('')
const confirmColor = ref('primary')
const confirmAction = ref<(() => Promise<void>) | null>(null)

const snackbar = ref({
  show: false,
  text: '',
  color: 'success',
})

const showSnackbar = (text: string, color: string = 'success') => {
  snackbar.value = { show: true, text, color }
}

const openConfirmDialog = (title: string, message: string, color: string, action: () => Promise<void>) => {
  confirmTitle.value = title
  confirmMessage.value = message
  confirmColor.value = color
  confirmAction.value = action
  isConfirmDialogOpen.value = true
}

const handleConfirm = async () => {
  if (confirmAction.value) {
    await confirmAction.value()
  }
  isConfirmDialogOpen.value = false
}

const statusOptions = ['All', 'Active', 'Inactive', 'Suspended']

// Table headers
const headers = [
  { title: 'Company Name', key: 'name', sortable: true },
  { title: 'Email', key: 'email', sortable: true },
  { title: 'Contact', key: 'contact', sortable: true },
  { title: 'Status', key: 'status', sortable: true },
  { title: 'Joined Date', key: 'created_at', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch companies
const fetchCompanies = async () => {
  try {
    loading.value = true

    let url = `/api/companies?page=${page.value}&per_page=${itemsPerPage.value}`
    if (search.value)
      url += `&search=${search.value}`

    const response = await $api(url)

    let data = response?.data ?? []

    if (selectedStatus.value && selectedStatus.value !== 'All')
      data = data.filter((c: any) => c.status === selectedStatus.value)

    companies.value = data
    totalItems.value = response?.meta?.total ?? data.length
  }
  catch (error) {
    console.error('Error fetching companies:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCompanies()
})

const handleSearch = () => {
  page.value = 1
  fetchCompanies()
}

const handleDelete = (id: number) => {
  openConfirmDialog(
    'Delete Company',
    'Are you sure you want to delete this company? This action will soft-delete the record.',
    'error',
    async () => {
      try {
        await $api(`/api/companies/${id}`, { method: 'DELETE' })
        fetchCompanies()
        showSnackbar('Company deleted successfully')
      }
      catch (error: any) {
        console.error('Error deleting company:', error)
        showSnackbar(error?.response?._data?.message || 'Failed to delete company', 'error')
      }
    },
  )
}

const handleSuspend = (id: number) => {
  openConfirmDialog(
    'Suspend Company',
    'Are you sure you want to suspend this company? Users will not be able to login.',
    'warning',
    async () => {
      try {
        await $api(`/api/companies/${id}/suspend`, { method: 'POST' })
        fetchCompanies()
        showSnackbar('Company suspended successfully')
      }
      catch (error: any) {
        console.error('Error suspending company:', error)
        showSnackbar(error?.response?._data?.message || 'Failed to suspend company', 'error')
      }
    },
  )
}

const handleActivate = async (id: number) => {
  try {
    await $api(`/api/companies/${id}/activate`, { method: 'POST' })
    fetchCompanies()
    showSnackbar('Company activated successfully')
  }
  catch (error: any) {
    console.error('Error activating company:', error)
    showSnackbar(error?.response?._data?.message || 'Failed to activate company', 'error')
  }
}

const handleImpersonate = (id: number) => {
  openConfirmDialog(
    'Impersonate Admin',
    'You are about to impersonate this company admin. Proceed?',
    'primary',
    async () => {
      try {
        const response = await $api(`/api/companies/${id}/impersonate`, { method: 'POST' })
        if (response.token) {
          const accessToken = useCookie('accessToken')
          accessToken.value = response.token
          localStorage.setItem('accessToken', response.token)
          window.location.href = '/'
        }
      }
      catch (error: any) {
        console.error('Error impersonating company:', error)
        showSnackbar(error?.response?._data?.message || 'Failed to impersonate company', 'error')
      }
    },
  )
}

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    Active: 'success',
    Inactive: 'warning',
    Suspended: 'error',
  }

  return map[status] || 'primary'
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Companies
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage system tenants and corporate profiles
        </p>
      </div>
      <VBtn color="primary" prepend-icon="tabler-plus" to="/companies/create">
        Add Company
      </VBtn>
    </div>

    <!-- Filters -->
    <VCard class="mb-6">
      <VCardText>
        <VRow>
          <VCol cols="12" md="4">
            <VTextField v-model="search" placeholder="Search companies by name or email..."
              prepend-inner-icon="tabler-search" clearable @keyup.enter="handleSearch" @click:clear="handleSearch" />
          </VCol>
          <VCol cols="12" md="3">
            <VSelect v-model="selectedStatus" :items="statusOptions" label="Account Status" placeholder="All Statuses"
              clearable @update:model-value="handleSearch" />
          </VCol>
          <VCol cols="12" md="2">
            <VBtn color="primary" block class="mt-1" @click="handleSearch">
              Search
            </VBtn>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Data Table -->
    <VCard>
      <VDataTable :headers="headers" :items="companies" :loading="loading" :items-per-page="itemsPerPage" :page="page"
        :items-length="totalItems" @update:page="page = $event; fetchCompanies()"
        @update:items-per-page="itemsPerPage = $event; fetchCompanies()">
        <template #item.name="{ item }">
          <RouterLink :to="`/companies/${item.id}`"
            class="text-primary font-weight-medium text-decoration-none d-flex align-center gap-2">
            <VAvatar size="32" color="primary" variant="tonal" class="rounded">
              <span class="text-xs">{{ item.name.charAt(0) }}</span>
            </VAvatar>
            {{ item.name }}
          </RouterLink>
        </template>

        <template #item.status="{ item }">
          <VChip :color="getStatusColor(item.status)" size="small" class="text-uppercase">
            {{ item.status }}
          </VChip>
        </template>

        <template #item.actions="{ item }">
          <div class="d-flex gap-1">
            <VBtn icon="tabler-eye" variant="text" size="small" color="info" :to="`/companies/${item.id}`" />
            <VBtn icon="tabler-edit" variant="text" size="small" color="warning" :to="`/companies/${item.id}/edit`" />

            <!-- Suspend/Activate Toggle -->
            <VBtn v-if="item.status === 'Active'" icon="tabler-player-pause" variant="text" size="small"
              color="secondary" @click="handleSuspend(item.id)" title="Suspend" />
            <VBtn v-else icon="tabler-player-play" variant="text" size="small" color="success"
              @click="handleActivate(item.id)" title="Activate" />

            <!-- Impersonate -->
            <VBtn icon="tabler-user-share" variant="text" size="small" color="primary"
              @click="handleImpersonate(item.id)" title="Impersonate" />

            <VBtn icon="tabler-trash" variant="text" size="small" color="error" @click="handleDelete(item.id)"
              title="Delete" />
          </div>
        </template>
      </VDataTable>
    </VCard>

    <!-- Confirmation Dialog -->
    <VDialog v-model="isConfirmDialogOpen" max-width="500">
      <VCard>
        <VCardTitle class="text-h5 px-6 py-4">
          {{ confirmTitle }}
        </VCardTitle>
        <VCardText class="px-6 py-4">
          {{ confirmMessage }}
        </VCardText>
        <VCardActions class="px-6 py-4">
          <VSpacer />
          <VBtn color="secondary" variant="text" @click="isConfirmDialogOpen = false">
            Cancel
          </VBtn>
          <VBtn :color="confirmColor" variant="elevated" @click="handleConfirm">
            Confirm
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Snackbar -->
    <VSnackbar v-model="snackbar.show" :color="snackbar.color" :timeout="3000" location="top end">
      {{ snackbar.text }}
      <template #actions>
        <VBtn variant="text" @click="snackbar.show = false">
          Close
        </VBtn>
      </template>
    </VSnackbar>
  </div>
</template>
