<script setup lang="ts">
import { $api } from '@/utils/api'
import { onMounted, ref } from 'vue'
import { useModulePermission } from '@/plugins/casl/index'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'

// Define route meta
definePage({
  meta: {
    title: 'Vendors',
  },
})


const { canManage } = useModulePermission()
interface Vendor {
  id: number
  vender_id: string
  name: string
  email: string
  contact: string
  billing: { address: string; city: string; state: string }
  created_at: string
}

const vendors = ref<Vendor[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const isDeleteDialogVisible = ref(false)
const vendorToDelete = ref<number | null>(null)

// Table headers
const headers = [
  { title: 'Vendor ID', key: 'vender_id', sortable: true },
  { title: 'Name', key: 'name', sortable: true },
  { title: 'Email', key: 'email', sortable: true },
  { title: 'Contact', key: 'contact', sortable: false },
  { title: 'Created At', key: 'created_at', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch vendors
const fetchVendors = async () => {
  try {
    loading.value = true

    const response = await $api('/venders', {
      params: {
        page: page.value,
        per_page: itemsPerPage.value,
        search: search.value,
      },
    })

    vendors.value = response.data
    totalItems.value = response.meta.total
  }
  catch (error) {
    console.error('Error fetching vendors:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchVendors()
})

// Handle search
const handleSearch = () => {
  page.value = 1
  fetchVendors()
}

const handleDelete = (id: number) => {
  vendorToDelete.value = id
  isDeleteDialogVisible.value = true
}

const confirmDelete = async (confirmed: boolean) => {
  if (confirmed && vendorToDelete.value) {
    try {
      await $api(`/venders/${vendorToDelete.value}`, { method: 'DELETE' })
      fetchVendors()
    }
    catch (error) {
      console.error('Error deleting vendor:', error)
    }
  }
}

// Format date
const formatDate = (dateString: string) => {
  if (!dateString) return ''
  // Convert standard SQL datetime 'YYYY-MM-DD HH:MM:SS' strings to UTC ISO format for proper local time zone conversion
  const parsedStr = dateString.includes('T') ? dateString : dateString.replace(' ', 'T') + 'Z'
  const date = new Date(parsedStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}`
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Vendors
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage your vendors and suppliers
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        to="/vendors/create"
       :disabled="!canManage('vendor')">
        Add Vendor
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
              placeholder="Search vendors..."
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
        :items="vendors"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchVendors()"
        @update:items-per-page="itemsPerPage = $event; fetchVendors()"
      >
        <template #item.vender_id="{ item }">
          <span class="font-weight-medium">VEND-{{ String(item.vender_id).padStart(4, '0') }}</span>
        </template>

        <template #item.created_at="{ item }">
          {{ formatDate(item.created_at) }}
        </template>

        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-eye"
            variant="text"
            size="small"
            color="info"
            :to="`/vendors/${item.id}`"
          />
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :to="`/vendors/${item.id}/edit`" :disabled="!canManage('vendor')" />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            @click="handleDelete(item.id)" :disabled="!canManage('vendor')" />
        </template>
      </VDataTable>
    </VCard>

    <ConfirmDialog
      v-model:isDialogVisible="isDeleteDialogVisible"
      confirmation-question="Are you sure you want to delete this vendor?"
      @confirm="confirmDelete"
    />
  </div>
</template>
