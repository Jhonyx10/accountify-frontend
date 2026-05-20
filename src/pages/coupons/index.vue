<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { $api } from '@/utils/api'
import { useModulePermission } from '@/plugins/casl/index'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    title: 'Coupons',
  },
})

const { canManage } = useModulePermission()
interface Coupon {
  id: number
  name: string
  code: string
  discount: number
  limit: number
  description: string
  is_active: number
  expires_at?: string | null
  used_count?: number
}

const coupons = ref<Coupon[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedStatus = ref<number | null>(null)

const statusOptions = [
  { title: 'Active', value: 1 },
  { title: 'Disabled', value: 0 },
]

const headers = [
  { title: 'Name', key: 'name', sortable: true },
  { title: 'Code', key: 'code', sortable: true },
  { title: 'Discount (%)', key: 'discount', sortable: true },
  { title: 'Limit', key: 'limit', sortable: true },
  { title: 'Used', key: 'used_count', sortable: true },
  { title: 'Expires At', key: 'expires_at', sortable: true },
  { title: 'Status', key: 'is_active', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Dialog State
const isDialogVisible = ref(false)
const dialogMode = ref<'add' | 'edit'>('add')
const isSubmitting = ref(false)
const formRef = ref()

// Delete Dialog State
const isDeleteDialogVisible = ref(false)
const couponToDelete = ref<Coupon | null>(null)
const isDeleting = ref(false)

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showMessage = (message: string) => {
  messageContent.value = message
  isMessageDialogVisible.value = true
}

const defaultForm = {
  id: 0,
  name: '',
  code: '',
  discount: '',
  limit: '',
  description: '',
  is_active: 1,
  expires_at: null,
}

const form = ref({ ...defaultForm })

let suggestCodeTimeout: any = null
watch(() => form.value.name, newName => {
  if (dialogMode.value !== 'add')
    return
  if (!newName || newName.length < 3)
    return

  if (suggestCodeTimeout)
    clearTimeout(suggestCodeTimeout)
  suggestCodeTimeout = setTimeout(async () => {
    try {
      const response = await $api('/coupons/suggest-code', {
        method: 'POST',
        body: { title: newName },
      })

      if (response?.code)
        form.value.code = response.code
    }
    catch (e) {
      console.error('Failed to suggest coupon code:', e)
    }
  }, 500)
})

const rules = {
  required: (v: any) => (v !== null && v !== undefined && v !== '') || 'Required',
  percentage: (v: any) => (v >= 0 && v <= 100) || 'Must be between 0 and 100',
  minZero: (v: any) => v >= 0 || 'Cannot be negative',
}

// Fetch items
const fetchCoupons = async () => {
  try {
    loading.value = true

    let url = `/coupons?page=${page.value}&per_page=${itemsPerPage.value}`

    if (selectedStatus.value !== null)
      url += `&is_active=${selectedStatus.value}`

    if (search.value)
      url += `&search=${search.value}`

    const response = await $api(url)

    coupons.value = response?.data ?? []
    totalItems.value = response?.meta?.total ?? coupons.value.length
  }
  catch (error) {
    console.error('Error fetching coupons:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCoupons()
})

let searchTimeout: any = null
watch(search, () => {
  if (searchTimeout)
    clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    page.value = 1
    fetchCoupons()
  }, 1500)
})

const handleSearch = () => {
  page.value = 1
  fetchCoupons()
}

const openAddDialog = () => {
  form.value = { ...defaultForm }
  dialogMode.value = 'add'
  isDialogVisible.value = true
}

const openEditDialog = (item: any) => {
  form.value = {
    ...defaultForm,
    ...item,
    discount: item.discount.toString(),
    limit: item.limit.toString(),
    expires_at: item.expires_at ? new Date(item.expires_at).toISOString().substring(0, 10) : null,
  }
  dialogMode.value = 'edit'
  isDialogVisible.value = true
}

const openDeleteConfirm = (item: Coupon) => {
  couponToDelete.value = item
  isDeleteDialogVisible.value = true
}

const confirmDelete = async () => {
  if (!couponToDelete.value)
    return

  isDeleting.value = true
  try {
    await $api(`/coupons/${couponToDelete.value.id}`, { method: 'DELETE' })
    isDeleteDialogVisible.value = false
    fetchCoupons()
  }
  catch (error: any) {
    console.error('Error deleting coupon:', error)
    showMessage(error?.response?._data?.message || 'Failed to delete coupon')
  }
  finally {
    isDeleting.value = false
    couponToDelete.value = null
  }
}

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    isSubmitting.value = true
    try {
      const url = dialogMode.value === 'add' ? '/coupons' : `/coupons/${form.value.id}`
      const method = dialogMode.value === 'add' ? 'POST' : 'PUT'

      await $api(url, {
        method,
        body: form.value,
      })

      isDialogVisible.value = false
      fetchCoupons()
    }
    catch (error: any) {
      console.error('Submission error', error)
      showMessage(error?.response?._data?.message || 'Failed to save coupon')
    }
    finally {
      isSubmitting.value = false
    }
  }
}

const showDatePicker = (e: Event) => {
  const target = e.target as HTMLElement
  const input = target.closest('.v-input')?.querySelector('input')
  if (input && 'showPicker' in input) {
    try {
      (input as any).showPicker()
    }
    catch (err) { }
  }
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Coupons
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage promotional discounts for subscription plans.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        :disabled="!canManage('coupons')"
        @click="openAddDialog"
      >
        Add Coupon
      </VBtn>
    </div>

    <!-- Filters -->
    <VCard class="mb-6">
      <VCardText>
        <VRow>
          <VCol
            cols="12"
            md="6"
          >
            <VTextField
              v-model="search"
              placeholder="Search name or code..."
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
              label="Status"
              placeholder="All Statuses"
              clearable
              hide-details
              @update:model-value="handleSearch"
            />
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Data Table -->
    <VCard>
      <VDataTable
        :headers="headers as any"
        :items="coupons"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchCoupons()"
        @update:items-per-page="itemsPerPage = $event; fetchCoupons()"
      >
        <template #item.name="{ item }">
          <span class="font-weight-medium">{{ item.name }}</span>
          <div
            v-if="item.description"
            class="text-caption text-medium-emphasis text-truncate"
            style="max-width: 250px;"
          >
            {{ item.description }}
          </div>
        </template>

        <template #item.code="{ item }">
          <VChip
            variant="tonal"
            color="primary"
            class="font-weight-bold font-monospace"
          >
            {{ item.code }}
          </VChip>
        </template>

        <template #item.discount="{ item }">
          <span class="text-success font-weight-bold">{{ item.discount }}%</span>
        </template>

        <template #item.used_count="{ item }">
          <span v-if="item.limit === 0">
            {{ item.used_count || 0 }} / Unlimited
          </span>
          <span
            v-else
            :class="{ 'text-error font-weight-bold': (item.used_count || 0) >= item.limit }"
          >
            {{ item.used_count || 0 }} / {{ item.limit }}
          </span>
        </template>

        <template #item.expires_at="{ item }">
          <span
            v-if="!item.expires_at"
            class="text-caption text-medium-emphasis"
          >No expiry</span>
          <span v-else>
            {{ new Date(item.expires_at).toLocaleDateString(undefined, {
              year: 'numeric', month: 'short', day: 'numeric',
            }) }}
          </span>
        </template>

        <template #item.is_active="{ item }">
          <VChip
            :color="item.is_active ? 'success' : 'error'"
            size="small"
          >
            {{ item.is_active ? 'Active' : 'Disabled' }}
          </VChip>
        </template>

        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :disabled="!canManage('coupons')"
            @click="openEditDialog(item)"
          />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            :disabled="!canManage('coupons')"
            @click="openDeleteConfirm(item)"
          />
        </template>
      </VDataTable>
    </VCard>

    <!-- Add/Edit Dialog -->
    <VDialog
      v-model="isDialogVisible"
      max-width="500px"
    >
      <VCard>
        <VCardTitle class="pa-6 border-b d-flex justify-space-between align-center">
          <span class="text-h6">{{ dialogMode === 'add' ? 'Create New Coupon' : 'Edit Coupon' }}</span>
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
                  label="Coupon Name"
                  placeholder="e.g. Summer Sale"
                  :rules="[rules.required]"
                  required
                />
              </VCol>

              <VCol cols="12">
                <VTextField
                  v-model="form.code"
                  label="Coupon Code"
                  placeholder="e.g. SUMMER24"
                  class="font-monospace"
                  readonly
                  :rules="[rules.required]"
                  required
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model.number="form.discount"
                  label="Discount Percentage"
                  type="number"
                  suffix="%"
                  :rules="[rules.required, rules.percentage]"
                  required
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model.number="form.limit"
                  label="Usage Limit"
                  type="number"
                  :rules="[rules.required, rules.minZero]"
                  required
                  hint="0 for unlimited"
                  persistent-hint
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="form.expires_at"
                  label="Expiration Date"
                  type="date"
                  clearable
                  hint="Optional. Leave blank for no expiry."
                  persistent-hint
                  @click="showDatePicker"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VSwitch
                  v-model="form.is_active"
                  :true-value="1"
                  :false-value="0"
                  label="Active"
                  color="success"
                />
              </VCol>

              <VCol cols="12">
                <VTextarea
                  v-model="form.description"
                  label="Description"
                  rows="2"
                  placeholder="Optional notes..."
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
            {{ dialogMode === 'add' ? 'Save Coupon' : 'Update Coupon' }}
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Delete Confirmation Dialog -->
    <VDialog
      v-model="isDeleteDialogVisible"
      max-width="400px"
      persistent
    >
      <VCard class="text-center">
        <VCardText class="pa-10">
          <div class="mb-6">
            <VAvatar
              color="error"
              variant="tonal"
              size="72"
            >
              <VIcon
                icon="tabler-alert-circle"
                size="40"
              />
            </VAvatar>
          </div>

          <h3 class="text-h5 font-weight-bold mb-2">
            Delete Coupon?
          </h3>

          <p class="text-body-1 text-medium-emphasis mb-6">
            Are you sure you want to delete <span class="font-weight-bold text-high-emphasis">{{ couponToDelete?.name
            }}</span>?
            <br>This action cannot be undone and will affect future use.
          </p>

          <div class="d-flex justify-center gap-3">
            <VBtn
              variant="tonal"
              color="secondary"
              @click="isDeleteDialogVisible = false"
            >
              Cancel
            </VBtn>
            <VBtn
              color="error"
              :loading="isDeleting"
              @click="confirmDelete"
            >
              Delete
            </VBtn>
          </div>
        </VCardText>
      </VCard>
    </VDialog>

    <MessageDialog
      v-model:is-dialog-visible="isMessageDialogVisible"
      :message="messageContent"
    />
  </div>
</template>
