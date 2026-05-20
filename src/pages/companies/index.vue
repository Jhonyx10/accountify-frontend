<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { $api } from '@/utils/api'
import { useModulePermission } from '@/plugins/casl/index'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'

definePage({
  meta: {
    title: 'Companies',
  },
})

const { canManage } = useModulePermission()
interface Company {
  id: number
  name: string
  email: string
  contact: string
  status: string
  created_at: string
}

const companies = ref<Company[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<string | null>(null)
const selectedDates = ref<any[]>([])
const isDateMenuOpen = ref(false)

const snackbar = ref({
  show: false,
  text: '',
  color: 'success',
})

const isDeleteDialogVisible = ref(false)
const companyToDelete = ref<number | null>(null)

// Formatting the button label for dates
const dateRangeLabel = computed(() => {
  if (!selectedDates.value || selectedDates.value.length === 0)
    return 'Filter by Date'

  const start = new Date(selectedDates.value[0]).toLocaleDateString()
  if (selectedDates.value.length === 1)
    return `From: ${start}`

  const end = new Date(selectedDates.value[selectedDates.value.length - 1]).toLocaleDateString()

  return `${start} - ${end}`
})

function showSnackbar(text: string, color: string = 'success') {
  snackbar.value = { show: true, text, color }
}

const handleConfirm = async (confirmed: boolean) => {
  if (confirmed && companyToDelete.value) {
    try {
      await $api(`/companies/${companyToDelete.value}`, { method: 'DELETE' })
      fetchCompanies()
      showSnackbar('Company deleted successfully')
    }
    catch (error: any) {
      console.error('Error deleting company:', error)
      showSnackbar(error?.response?._data?.message || 'Failed to delete company', 'error')
    }
    finally {
      companyToDelete.value = null
    }
  }
}

const statusOptions = ['All', 'Active', 'Inactive', 'Suspended']

const headers = [
  { title: 'Company Name', key: 'name', sortable: true },
  { title: 'Email', key: 'email', sortable: true },
  { title: 'Contact', key: 'contact', sortable: true },
  { title: 'Status', key: 'status', sortable: true },
  { title: 'Joined Date', key: 'created_at', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

const fetchCompanies = async () => {
  try {
    loading.value = true

    const url = `/companies?page=${page.value}&per_page=${itemsPerPage.value}`
    const response = await $api(url)

    companies.value = response?.data ?? []
    totalItems.value = response?.meta?.total ?? companies.value.length
  }
  catch (error) {
    console.error('Error fetching companies:', error)
  }
  finally {
    loading.value = false
  }
}

// Fixed Filtering Logic
const filteredCompanies = computed(() => {
  return companies.value.filter(company => {
    // 1. Search Filter
    const query = search.value?.toLowerCase() || ''

    const matchesSearch = !query
      || company.name?.toLowerCase().includes(query)
      || company.email?.toLowerCase().includes(query)
      || company.contact?.toLowerCase().includes(query)

    // 2. Status Filter
    const matchesStatus = !selectedStatus.value
      || selectedStatus.value === 'All'
      || company.status === selectedStatus.value

    // 3. Date Range Filter
    let matchesDate = true
    if (selectedDates.value && selectedDates.value.length > 0) {
      const createdDate = new Date(company.created_at).setHours(0, 0, 0, 0)
      const start = new Date(selectedDates.value[0]).setHours(0, 0, 0, 0)
      const end = new Date(selectedDates.value[selectedDates.value.length - 1]).setHours(23, 59, 59, 999)

      matchesDate = createdDate >= start && createdDate <= end
    }

    return matchesSearch && matchesStatus && matchesDate
  })
})

onMounted(() => {
  fetchCompanies()
})

const clearDates = () => {
  selectedDates.value = []
  isDateMenuOpen.value = false
}

const handleDelete = (id: number) => {
  companyToDelete.value = id
  isDeleteDialogVisible.value = true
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
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Companies
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage system tenants and corporate profiles
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        to="/companies/create"
        :disabled="!canManage('companies')"
      >
        Add Company
      </VBtn>
    </div>

    <VCard class="mb-6">
      <VCardText>
        <VRow align="center">
          <VCol
            cols="12"
            md="4"
          >
            <VTextField
              v-model="search"
              placeholder="Search name or email..."
              prepend-inner-icon="tabler-search"
              clearable
              hide-details
            />
          </VCol>

          <VCol
            cols="12"
            md="4"
          >
            <VSelect
              v-model="selectedStatus"
              :items="statusOptions"
              label="Account Status"
              clearable
              hide-details
            />
          </VCol>

          <VCol
            cols="12"
            md="4"
          >
            <VMenu
              v-model="isDateMenuOpen"
              :close-on-content-click="false"
            >
              <template #activator="{ props }">
                <VBtn
                  v-bind="props"
                  variant="outlined"
                  block
                  height="44"
                  prepend-icon="tabler-calendar"
                  class="justify-start text-none font-weight-regular"
                  :color="selectedDates.length ? 'primary' : 'default'"
                >
                  <span class="text-truncate">{{ dateRangeLabel }}</span>
                  <VSpacer />
                  <VIcon
                    v-if="selectedDates.length"
                    icon="tabler-x"
                    size="small"
                    @click.stop="clearDates"
                  />
                </VBtn>
              </template>

              <VCard>
                <VDatePicker
                  v-model="selectedDates"
                  multiple="range"
                  @update:model-value="selectedDates.length > 1 && (isDateMenuOpen = false)"
                />
                <VCardActions>
                  <VSpacer />
                  <VBtn
                    variant="text"
                    @click="clearDates"
                  >
                    Clear
                  </VBtn>
                  <VBtn
                    color="primary"
                    @click="isDateMenuOpen = false"
                  >
                    Done
                  </VBtn>
                </VCardActions>
              </VCard>
            </VMenu>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <VCard>
      <VDataTable
        v-model:page="page"
        :headers="headers"
        :items="filteredCompanies"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :items-length="totalItems"
        @update:page="fetchCompanies"
        @update:items-per-page="fetchCompanies"
      >
        <template #item.name="{ item }">
          <RouterLink
            :to="`/companies/${item.id}`"
            class="text-white font-weight-medium text-decoration-none d-flex align-center gap-2"
          >
            <VAvatar
              size="32"
              color="primary"
              variant="tonal"
              class="rounded"
            >
              <span class="text-xs">{{ item.name.charAt(0) }}</span>
            </VAvatar>
            {{ item.name }}
          </RouterLink>
        </template>

        <template #item.status="{ item }">
          <VChip
            :color="getStatusColor(item.status)"
            size="small"
            class="text-uppercase"
          >
            {{ item.status }}
          </VChip>
        </template>

        <template #item.created_at="{ item }">
          <AppDateTime :date="item.created_at" />
        </template>

        <template #item.actions="{ item }">
          <div class="d-flex gap-1">
            <VBtn
              icon="tabler-eye"
              variant="text"
              size="small"
              color="info"
              :to="`/companies/${item.id}`"
            />
            <VBtn
              icon="tabler-edit"
              variant="text"
              size="small"
              color="warning"
              :to="`/companies/${item.id}/edit`"
              :disabled="!canManage('companies')"
            />
            <VBtn
              icon="tabler-trash"
              variant="text"
              size="small"
              color="error"
              title="Delete"
              :disabled="!canManage('companies')"
              @click="handleDelete(item.id)"
            />
          </div>
        </template>
      </VDataTable>
    </VCard>

    <ConfirmDialog
      v-model:is-dialog-visible="isDeleteDialogVisible"
      confirmation-question="Are you sure you want to delete this company?"
      @confirm="handleConfirm"
    />
  </div>
</template>
