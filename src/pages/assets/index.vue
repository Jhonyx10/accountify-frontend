<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { watchDebounced } from '@vueuse/core'
import { useApi } from '@/composables/useApi'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'
import { useModulePermission } from '@/plugins/casl/index'

definePage({
  meta: {
    title: 'Assets',
  },
})

const { canManage } = useModulePermission()
interface Asset {
  id: number
  name: string
  purchase_date: string
  supported_date: string
  amount: number
  description: string | null
  created_at: string
}

const assets = ref<Asset[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)

const isConfirmDialogVisible = ref(false)
const assetIdToDelete = ref<number | null>(null)

const headers = [
  { title: 'Name', key: 'name', sortable: true },
  { title: 'Purchase Date', key: 'purchase_date', sortable: true },
  { title: 'Supported Date', key: 'supported_date', sortable: true },
  { title: 'Amount', key: 'amount', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Dialog State
const isDialogVisible = ref(false)
const dialogMode = ref<'add' | 'edit'>('add')
const isSubmitting = ref(false)
const formRef = ref()

const defaultForm = {
  id: 0,
  name: '',
  purchase_date: '',
  supported_date: '',
  amount: '',
  description: '',
}

const form = ref({ ...defaultForm })

const rules = {
  required: (v: any) => !!v || 'Required',
}

// Fetch items
const fetchAssets = async () => {
  try {
    loading.value = true

    const params = new URLSearchParams()

    params.set('page', page.value.toString())
    params.set('per_page', itemsPerPage.value.toString())
    if (search.value)
      params.set('search', search.value)

    const { data, error } = await useApi(`/assets?${params.toString()}`).get().json()

    if (!error.value && data.value) {
      assets.value = data.value.data
      totalItems.value = data.value.meta.total
    }
  }
  catch (error) {
    console.error('Error fetching assets:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchAssets()
})

// Debounced Search
watchDebounced(
  search,
  () => {
    page.value = 1
    fetchAssets()
  },
  { debounce: 2000 },
)

const openAddDialog = () => {
  form.value = { ...defaultForm }
  dialogMode.value = 'add'
  isDialogVisible.value = true
}

const openEditDialog = (item: Asset) => {
  form.value = {
    id: item.id,
    name: item.name,
    purchase_date: item.purchase_date,
    supported_date: item.supported_date,
    amount: item.amount.toString(),
    description: item.description || '',
  }
  dialogMode.value = 'edit'
  isDialogVisible.value = true
}

const handleDelete = (id: number) => {
  assetIdToDelete.value = id
  isConfirmDialogVisible.value = true
}

const confirmDelete = async (confirmed: boolean) => {
  if (!confirmed || !assetIdToDelete.value)
    return

  try {
    const { error } = await useApi(`/assets/${assetIdToDelete.value}`).delete().json()
    if (!error.value)
      fetchAssets()
  }
  catch (e) {
    console.error('Delete error:', e)
  }
  finally {
    assetIdToDelete.value = null
  }
}

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    isSubmitting.value = true
    try {
      const payload = {
        name: form.value.name,
        purchase_date: form.value.purchase_date,
        supported_date: form.value.supported_date,
        amount: form.value.amount,
        description: form.value.description,
      }

      let response
      if (dialogMode.value === 'add')
        response = await useApi('/assets').post(payload).json()

      else
        response = await useApi(`/assets/${form.value.id}`).put(payload).json()

      if (!response.error.value) {
        isDialogVisible.value = false
        fetchAssets() // Refresh list
      }
    }
    catch (error) {
      console.error('Submission error', error)
    }
    finally {
      isSubmitting.value = false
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
          Assets
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage company assets and depreciation schedules.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        :disabled="!canManage('assets')"
        @click="openAddDialog"
      >
        Add Asset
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
              placeholder="Search asset name..."
              prepend-inner-icon="tabler-search"
              clearable
              hide-details
            />
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Data Table -->
    <VCard>
      <VDataTable
        :headers="headers as any"
        :items="assets"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchAssets()"
        @update:items-per-page="itemsPerPage = $event; fetchAssets()"
      >
        <template #item.name="{ item }">
          <span class="font-weight-medium text-high-emphasis">{{ item.name }}</span>
          <div
            v-if="item.description"
            class="text-caption text-medium-emphasis text-truncate"
            style="max-width: 150px;"
          >
            {{ item.description }}
            <VTooltip
              activator="parent"
              location="top"
              max-width="300px"
            >
              {{ item.description }}
            </VTooltip>
          </div>
        </template>

        <template #item.purchase_date="{ item }">
          <span>{{ item.purchase_date }}</span>
        </template>

        <template #item.supported_date="{ item }">
          <span>{{ item.supported_date }}</span>
        </template>

        <template #item.amount="{ item }">
          <span class="font-weight-medium">₱{{ Number(item.amount).toLocaleString('en-PH', { minimumFractionDigits: 2 })
          }}</span>
        </template>

        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :disabled="!canManage('assets')"
            @click="openEditDialog(item)"
          />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            :disabled="!canManage('assets')"
            @click="handleDelete(item.id)"
          />
        </template>
      </VDataTable>
    </VCard>

    <!-- Confirm Dialog -->
    <ConfirmDialog
      v-model:is-dialog-visible="isConfirmDialogVisible"
      confirmation-question="Are you sure you want to delete this asset?"
      confirm-title="Deleted!"
      confirm-msg="Asset has been deleted successfully."
      cancel-title="Cancelled"
      cancel-msg="Asset deletion cancelled."
      @confirm="confirmDelete"
    />

    <!-- Add/Edit Dialog -->
    <VDialog
      v-model="isDialogVisible"
      max-width="600px"
    >
      <VCard>
        <VCardTitle class="pa-6 border-b d-flex justify-space-between align-center">
          <span class="text-h6">{{ dialogMode === 'add' ? 'Add New Asset' : 'Edit Asset' }}</span>
          <VBtn
            icon="tabler-x"
            variant="text"
            size="small"
            @click="isDialogVisible = false"
          />
        </VCardTitle>
        <VCardText class="pa-6">
          <VForm
            ref="formRef"
            @submit.prevent="submitForm"
          >
            <VRow>
              <VCol cols="12">
                <VTextField
                  v-model="form.name"
                  label="Asset Name"
                  placeholder="e.g. MacBook Pro 16"
                  :rules="[rules.required]"
                  required
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <AppDateTimePicker
                  v-model="form.purchase_date"
                  label="Purchase Date"
                  :config="{ enableTime: false, dateFormat: 'Y-m-d' }"
                  :rules="[rules.required]"
                  required
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <AppDateTimePicker
                  v-model="form.supported_date"
                  label="Supported Date"
                  :config="{ enableTime: false, dateFormat: 'Y-m-d' }"
                  :rules="[rules.required]"
                  required
                />
              </VCol>

              <VCol cols="12">
                <VTextField
                  v-model="form.amount"
                  label="Amount"
                  type="number"
                  prefix="₱"
                  :rules="[rules.required]"
                  required
                />
              </VCol>

              <VCol cols="12">
                <VTextarea
                  v-model="form.description"
                  label="Description"
                  rows="3"
                  placeholder="Optional details..."
                />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
        <VCardActions class="pa-6 border-t d-flex justify-end gap-3">
          <VBtn
            variant="tonal"
            color="secondary"
            @click="isDialogVisible = false"
          >
            Cancel
          </VBtn>
          <VBtn
            color="primary"
            :loading="isSubmitting"
            @click="submitForm"
          >
            {{ dialogMode === 'add' ? 'Save Asset' : 'Update Asset' }}
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>
