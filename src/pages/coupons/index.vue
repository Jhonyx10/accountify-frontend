<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'

definePage({
  meta: {
    title: 'Coupons',
  },
})

interface Coupon {
  id: number
  name: string
  code: string
  discount: number
  limit: number
  description: string
  is_active: number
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
  { title: 'Status', key: 'is_active', sortable: true },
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
  code: '',
  discount: '',
  limit: '',
  description: '',
  is_active: 1,
}

const form = ref({ ...defaultForm })

const rules = {
  required: (v: any) => !!v || 'Required',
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
  }
  dialogMode.value = 'edit'
  isDialogVisible.value = true
}

const handleDelete = async (id: number) => {
  if (confirm('Are you sure you want to delete this coupon?')) {
    try {
      await $api(`/coupons/${id}`, { method: 'DELETE' })
      fetchCoupons()
    }
    catch (error: any) {
      console.error('Error deleting coupon:', error)
      alert(error?.response?._data?.message || 'Failed to delete coupon')
    }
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
      alert(error?.response?._data?.message || 'Failed to save coupon')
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
          Coupons
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage promotional discounts for subscription plans.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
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
            md="4"
          >
            <VTextField
              v-model="search"
              placeholder="Search name or code..."
              prepend-inner-icon="tabler-search"
              clearable
              hide-details
              @keyup.enter="handleSearch"
              @click:clear="handleSearch"
            />
          </VCol>
          <VCol
            cols="12"
            md="3"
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
          <span :class="{ 'text-error font-weight-bold': (item.used_count || 0) >= item.limit }">
            {{ item.used_count || 0 }} / {{ item.limit }}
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
            @click="openEditDialog(item)"
          />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            @click="handleDelete(item.id)"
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

              <VCol cols="12">
                <VTextarea
                  v-model="form.description"
                  label="Description"
                  rows="2"
                  placeholder="Optional notes..."
                />
              </VCol>

              <VCol cols="12">
                <VSwitch
                  v-model="form.is_active"
                  :true-value="1"
                  :false-value="0"
                  label="Active"
                  color="success"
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
  </div>
</template>
