<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { $api } from '@/utils/api'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'
import PlanAddEditModal from '@/pages/plans/components/PlanAddEditModal.vue'
import PlanViewModal from '@/pages/plans/components/PlanViewModal.vue'
import { useModulePermission } from '@/plugins/casl/index'

definePage({
  meta: {
    title: 'Plans',
  },
})

const { canManage } = useModulePermission()
interface Plan {
  id: number
  name: string
  price: number
  duration: string
  max_users: number
  max_customers: number
  max_venders: number
  max_invoices: number
  storage_limit: number
  trial: string
  trial_days?: number
  is_disable: number
  users_count?: number
  description?: string
  enable_chatgpt?: string
}

const plans = ref<Plan[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedFilter = ref<string | null>(null)

const filterOptions = [
  { title: 'Active', value: 'active' },
  { title: 'InActive', value: 'disabled' },
]

const filteredPlans = computed(() => {
  let result = plans.value

  if (selectedFilter.value === 'active')
    result = result.filter(p => !p.is_disable || p.is_disable === 0)
  else if (selectedFilter.value === 'disabled')
    result = result.filter(p => p.is_disable && p.is_disable === 1)

  return result
})

const headers = [
  { title: 'Plan Name', key: 'name', sortable: true },
  { title: 'Price', key: 'price', sortable: true },
  { title: 'Duration', key: 'duration', sortable: true },
  { title: 'Active Subscribers', key: 'users_count', sortable: true },
  { title: 'Status', key: 'status', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Dialog State
const isDialogVisible = ref(false)
const isViewDialogVisible = ref(false)
const selectedPlan = ref<Plan | null>(null)
const dialogMode = ref<'add' | 'edit'>('add')
const isSubmitting = ref(false)
const formRef = ref()

// Modal States
const isConfirmDialogVisible = ref(false)
const isDeleting = ref(false)
const itemToDeleteId = ref<number | null>(null)

const isSnackbarVisible = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref('success')

const defaultForm = {
  id: 0,
  name: '',
  price: '',
  duration: 'Monthly',
  max_users: undefined,
  max_customers: undefined,
  max_venders: undefined,
  max_invoices: undefined,
  storage_limit: undefined,
  description: '',
  trial: 0,
  trial_days: undefined,
  enable_chatgpt: 0,
  is_disable: 0,
}

const form = ref({ ...defaultForm })

const durationOptions = ['Monthly', 'Yearly', 'Lifetime']

const rules = {
  required: (v: any) => !!v || typeof v === 'number' || 'Required',
}

// Fetch items
const fetchPlans = async () => {
  try {
    loading.value = true

    const response = await $api('/plans?per_page=1000')

    plans.value = response?.data ?? response ?? []
  }
  catch (error) {
    console.error('Error fetching plans:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchPlans()
})

const openViewDialog = (item: any) => {
  selectedPlan.value = item
  isViewDialogVisible.value = true
}

const openAddDialog = () => {
  form.value = { ...defaultForm }
  dialogMode.value = 'add'
  isDialogVisible.value = true
}

const openEditDialog = (item: any) => {
  form.value = { ...defaultForm, ...item }
  dialogMode.value = 'edit'
  isDialogVisible.value = true
}

const handleDelete = (id: number) => {
  itemToDeleteId.value = id
  isConfirmDialogVisible.value = true
}

const confirmDelete = async (confirmed: boolean) => {
  if (!confirmed) {
    isConfirmDialogVisible.value = false
    itemToDeleteId.value = null

    return
  }

  if (itemToDeleteId.value) {
    isDeleting.value = true
    try {
      await $api(`/plans/${itemToDeleteId.value}`, { method: 'DELETE' })

      snackbarMessage.value = 'Plan has been deleted successfully.'
      snackbarColor.value = 'success'
      isSnackbarVisible.value = true

      isConfirmDialogVisible.value = false
      fetchPlans()
    }
    catch (error: any) {
      console.error('Error deleting plan:', error)
      snackbarMessage.value = error?.response?._data?.message || 'Failed to delete plan'
      snackbarColor.value = 'error'
      isSnackbarVisible.value = true
    }
    finally {
      isDeleting.value = false
      itemToDeleteId.value = null
    }
  }
}

// Replace the old submitForm in your index.vue script section
const submitForm = async (formData: any) => {
  // We don't call validate() here because the Child already did it!
  isSubmitting.value = true
  try {
    const url = dialogMode.value === 'add' ? '/plans' : `/plans/${formData.id}`
    const method = dialogMode.value === 'add' ? 'POST' : 'PUT'

    await $api(url, {
      method,
      body: formData, // Use the data passed from the child emit
    })

    isDialogVisible.value = false

    snackbarMessage.value = `Plan has been ${dialogMode.value === 'add' ? 'created' : 'updated'} successfully.`
    snackbarColor.value = 'success'
    isSnackbarVisible.value = true

    fetchPlans()
  }
  catch (error: any) {
    console.error('Submission error', error)
    snackbarMessage.value = error?.response?._data?.message || 'Failed to save plan'
    snackbarColor.value = 'error'
    isSnackbarVisible.value = true
  }
  finally {
    isSubmitting.value = false
  }
}

const formatLimit = (val: number) => {
  return val < 0 ? 'Unlimited' : val
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Subscription Plans
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage plans offered to tenant companies. Let your users scale.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        :disabled="!canManage('plans')"
        @click="openAddDialog"
      >
        Add Plan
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
              placeholder="Search plan name..."
              prepend-inner-icon="tabler-search"
              clearable
              hide-details
            />
          </VCol>
          <VCol
            cols="12"
            md="3"
          >
            <VSelect
              v-model="selectedFilter"
              :items="filterOptions"
              label="Filter Status"
              placeholder="All Plans"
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
        :items="filteredPlans"
        :search="search"
        :loading="loading"
      >
        <template #item.name="{ item }">
          <span class="font-weight-medium text-high-emphasis">{{ item.name }}</span>
          <div
            v-if="item.trial === 'on'"
            class="text-caption text-success mt-1"
          >
            {{ item.trial_days }} Days Free Trial
          </div>
        </template>

        <template #item.price="{ item }">
          <span class="font-weight-bold h6">₱{{ Number(item.price).toLocaleString('en-PH', {
            minimumFractionDigits: 2,
          }) }}</span>
        </template>

        <template #item.users_count="{ item }">
          <VChip
            size="small"
            variant="tonal"
            color="info"
          >
            {{ item.users_count }} active
          </VChip>
        </template>

        <template #item.status="{ item }">
          <VChip
            :color="item.is_disable ? 'error' : 'success'"
            size="small"
          >
            {{ item.is_disable ? 'InActive' : 'Active' }}
          </VChip>
        </template>

        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-eye"
            variant="text"
            size="small"
            color="info"
            @click="openViewDialog(item)"
          />
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :disabled="!canManage('plans')"
            @click="openEditDialog(item)"
          />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            :disabled="!canManage('plans')"
            @click="handleDelete(item.id)"
          />
        </template>
      </VDataTable>
    </VCard>

    <!-- Add/Edit Dialog -->

    <PlanAddEditModal
      v-model:is-dialog-visible="isDialogVisible"
      :dialog-mode="dialogMode"
      :form="form"
      :is-submitting="isSubmitting"
      @submit="submitForm"
    />

    <!-- View Dialog -->
    <PlanViewModal
      v-model:is-dialog-visible="isViewDialogVisible"
      :selected-plan="selectedPlan"
    />

    <!-- Confirm Delete Dialog -->
    <ConfirmDialog
      v-model:is-dialog-visible="isConfirmDialogVisible"
      confirmation-question="Are you sure you want to delete this plan? Active subscriptions will not be affected."
      :is-submitting="isDeleting"
      @confirm="confirmDelete"
    />

    <!-- Notification Snackbar -->
    <VSnackbar
      v-model="isSnackbarVisible"
      location="top end"
      :color="snackbarColor"
      variant="flat"
    >
      {{ snackbarMessage }}
    </VSnackbar>
  </div>
</template>
