<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'
import AddEditTaxDialog from '@/components/dialogs/AddEditTaxDialog.vue'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'
import { useModulePermission } from '@/plugins/casl/index'
import { useSnackbar } from '@/composables/useSnackbar'

const { showSnackbar } = useSnackbar()

const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const taxes = ref<Tax[]>([])
const loading = ref(false)
const isDialogVisible = ref(false)
const isConfirmDialogVisible = ref(false)
const selectedTax = ref<Tax | undefined>()

interface Tax {
  id?: number
  name: string
  rate: number | string
  type: string
}

definePage({
  meta: {
    title: 'Taxes',
  },
})

const { canManage } = useModulePermission()

const fetchTaxes = async () => {
  try {
    loading.value = true

    let url = `/taxes?page=${page.value}&per_page=${itemsPerPage.value}`
    if (search.value)
      url += `&search=${search.value}`

    const response = await $api(url)

    taxes.value = response?.data ?? []
    totalItems.value = response?.meta?.total ?? response?.data?.length ?? 0
  }
  catch (error) {
    console.error('Error fetching Taxes:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchTaxes()
})

const handleSearch = () => {
  page.value = 1
  fetchTaxes()
}

const headers = [
  { title: 'Tax Name', key: 'name', sortable: true },
  { title: 'Rate (%)', key: 'rate', sortable: true },
  { title: 'Type', key: 'type', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false, align: 'center' as const },
]

const openCreateDialog = () => {
  selectedTax.value = { name: '', rate: '', type: 'Exclusive' }
  isDialogVisible.value = true
}

const editTax = (item: Tax) => {
  selectedTax.value = { ...item }
  isDialogVisible.value = true
}

const deleteTax = (item: Tax) => {
  selectedTax.value = item
  isConfirmDialogVisible.value = true
}

const handleConfirmDelete = async (confirmed: boolean) => {
  if (confirmed && selectedTax.value?.id) {
    try {
      await $api(`/taxes/${selectedTax.value.id}`, { method: 'DELETE' })
      showSnackbar('Tax deleted successfully!')
      fetchTaxes()

    }
    catch (error) {
      console.error('Error deleting tax:', error)
    }
  }
}

const handleTaxSubmit = async (taxData: Tax) => {
  try {
    if (taxData.id) {
      await $api(`/taxes/${taxData.id}`, {
        method: 'PUT',
        body: taxData,
      })
      showSnackbar('Tax updated successfully!')
    }
    else {
      await $api('/taxes', {
        method: 'POST',
        body: taxData,
      })
      showSnackbar('Tax created successfully!')
    }
    isDialogVisible.value = false
    fetchTaxes()
  }
  catch (error) {
    console.error('Error saving tax:', error)
  }
}
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Taxes
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage your system taxes.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        :disabled="!canManage('taxes')"
        @click="openCreateDialog"
      >
        Add Tax
      </VBtn>
    </div>

    <VCard>
      <VCardText class="d-flex align-center justify-end">
        <div
          class="d-flex gap-4"
          style="width: 400px;"
        >
          <VTextField
            v-model="search"
            label="Search"
            variant="outlined"
            hide-details
            prepend-inner-icon="tabler-search"
            density="compact"
            @keyup.enter="handleSearch"
          />
          <VBtn
            color="primary"
            @click="handleSearch"
          >
            Search
          </VBtn>
        </div>
      </VCardText>

      <VDataTable
        :headers="headers"
        :items="taxes"
        :loading="loading"
        hover
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchTaxes()"
        @update:items-per-page="itemsPerPage = $event; fetchTaxes()"
      >
        <template #item.rate="{ item }">
          {{ item.rate }}%
        </template>
        <template #item.actions="{ item }">
          <IconBtn
            :disabled="!canManage('taxes')"
            @click="editTax(item)"
          >
            <VIcon icon="tabler-edit" />
          </IconBtn>
          <IconBtn
            color="error"
            :disabled="!canManage('taxes')"
            @click="deleteTax(item)"
          >
            <VIcon icon="tabler-trash" />
          </IconBtn>
        </template>
      </VDataTable>
    </VCard>

    <AddEditTaxDialog
      v-model:is-dialog-visible="isDialogVisible"
      :tax="selectedTax"
      @submit="handleTaxSubmit"
    />

    <ConfirmDialog
      v-model:is-dialog-visible="isConfirmDialogVisible"
      confirmation-question="Are you sure you want to delete this tax? This action cannot be undone."
      @confirm="handleConfirmDelete"
    />
  </div>
</template>
