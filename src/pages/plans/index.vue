<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'

definePage({
  meta: {
    title: 'Plans',
  },
})

interface Plan {
  id: number
  name: string
  price: number
  duration: string
  max_users: number
  max_customers: number
  max_venders: number
  storage_limit: number
  trial: string
  trial_days?: number
  is_disable: number
  users_count?: number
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
  { title: 'Disabled', value: 'disabled' },
]

const headers = [
  { title: 'Plan Name', key: 'name', sortable: true },
  { title: 'Price', key: 'price', sortable: true },
  { title: 'Duration', key: 'duration', sortable: true },
  { title: 'Limits', key: 'limits', sortable: false },
  { title: 'Active Subscribers', key: 'users_count', sortable: true },
  { title: 'Status', key: 'status', sortable: true },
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
  price: '',
  duration: 'Monthly',
  max_users: 0,
  max_customers: 0,
  max_venders: 0,
  storage_limit: 0,
  description: '',
  trial: 'off',
  trial_days: 0,
  enable_chatgpt: 'off',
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
    let url = `/plans?page=${page.value}&per_page=${itemsPerPage.value}`

    if (search.value)
      url += `&search=${search.value}`

    if (selectedFilter.value === 'active')
      url += '&is_disable=0'
    else if (selectedFilter.value === 'disabled')
      url += '&is_disable=1'

    const response = await $api(url)

    plans.value = response?.data ?? []
    totalItems.value = response?.meta?.total ?? plans.value.length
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

const handleSearch = () => {
  page.value = 1
  fetchPlans()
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

const handleDelete = async (id: number) => {
  if (confirm('Are you sure you want to delete this plan? Active subscriptions will not be affected.')) {
    try {
      await $api(`/plans/${id}`, { method: 'DELETE' })
      fetchPlans()
    }
    catch (error: any) {
      console.error('Error deleting plan:', error)
      alert(error?.response?._data?.message || 'Failed to delete plan')
    }
  }
}

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  if (valid) {
    isSubmitting.value = true
    try {
      const url = dialogMode.value === 'add' ? '/plans' : `/plans/${form.value.id}`
      const method = dialogMode.value === 'add' ? 'POST' : 'PUT'

      await $api(url, {
        method,
        body: form.value,
      })

      isDialogVisible.value = false
      fetchPlans()
    }
    catch (error: any) {
      console.error('Submission error', error)
      alert(error?.response?._data?.message || 'Failed to save plan')
    }
    finally {
      isSubmitting.value = false
    }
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
              @keyup.enter="handleSearch"
              @click:clear="handleSearch"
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
        :items="plans"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchPlans()"
        @update:items-per-page="itemsPerPage = $event; fetchPlans()"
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

        <template #item.limits="{ item }">
          <div class="d-flex flex-column gap-1 text-caption text-medium-emphasis mt-1 mb-1">
            <div class="d-flex align-center gap-1">
              <VIcon
                icon="tabler-users"
                size="14"
              /> {{ formatLimit(item.max_users) }} Users
            </div>
            <div class="d-flex align-center gap-1">
              <VIcon
                icon="tabler-user-plus"
                size="14"
              /> {{ formatLimit(item.max_customers) }} Customers
            </div>
            <div class="d-flex align-center gap-1">
              <VIcon
                icon="tabler-database"
                size="14"
              /> {{ formatLimit(item.storage_limit) }} GB Storage
            </div>
          </div>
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
            {{ item.is_disable ? 'Disabled' : 'Active' }}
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
      max-width="800px"
    >
      <VCard>
        <VCardTitle class="pa-6 border-b d-flex justify-space-between align-center">
          <span class="text-h6">{{ dialogMode === 'add' ? 'Create New Plan' : 'Edit Plan' }}</span>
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
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="form.name"
                  label="Plan Name"
                  placeholder="e.g. Pro Plan"
                  :rules="[rules.required]"
                  required
                />
              </VCol>
              <VCol
                cols="12"
                md="3"
              >
                <VTextField
                  v-model.number="form.price"
                  label="Price"
                  type="number"
                  prefix="₱"
                  :rules="[rules.required]"
                  required
                />
              </VCol>
              <VCol
                cols="12"
                md="3"
              >
                <VSelect
                  v-model="form.duration"
                  :items="durationOptions"
                  label="Duration"
                  :rules="[rules.required]"
                  required
                />
              </VCol>

              <VCol cols="12">
                <div class="text-subtitle-2 font-weight-medium mb-3 mt-2">
                  Resource Limits (Use -1 for
                  Unlimited)
                </div>
                <VRow>
                  <VCol
                    cols="12"
                    md="3"
                  >
                    <VTextField
                      v-model.number="form.max_users"
                      label="Max Users"
                      type="number"
                      :rules="[rules.required]"
                    />
                  </VCol>
                  <VCol
                    cols="12"
                    md="3"
                  >
                    <VTextField
                      v-model.number="form.max_customers"
                      label="Max Customers"
                      type="number"
                      :rules="[rules.required]"
                    />
                  </VCol>
                  <VCol
                    cols="12"
                    md="3"
                  >
                    <VTextField
                      v-model.number="form.max_venders"
                      label="Max Vendors"
                      type="number"
                      :rules="[rules.required]"
                    />
                  </VCol>
                  <VCol
                    cols="12"
                    md="3"
                  >
                    <VTextField
                      v-model.number="form.storage_limit"
                      label="Storage Limit (GB)"
                      type="number"
                      :rules="[rules.required]"
                    />
                  </VCol>
                </VRow>
              </VCol>

              <VCol cols="12">
                <VTextarea
                  v-model="form.description"
                  label="Description"
                  rows="2"
                  placeholder="Plan features..."
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <div class="text-subtitle-2 font-weight-medium mb-2">
                  Features & Toggles
                </div>
                <VSwitch
                  v-model="form.trial"
                  true-value="on"
                  false-value="off"
                  label="Enable Free Trial"
                  color="primary"
                />
                <VExpandTransition>
                  <div
                    v-show="form.trial === 'on'"
                    class="mt-2 pl-4 border-s-2 border-primary"
                  >
                    <VTextField
                      v-model.number="form.trial_days"
                      label="Trial Days"
                      type="number"
                      density="compact"
                    />
                  </div>
                </VExpandTransition>
                <VSwitch
                  v-model="form.enable_chatgpt"
                  true-value="on"
                  false-value="off"
                  label="Enable ChatGPT Integration"
                  color="primary"
                  class="mt-2"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
                class="d-flex align-end"
              >
                <VCard
                  variant="tonal"
                  color="error"
                  class="w-100 pa-4 mb-2"
                >
                  <div class="d-flex justify-space-between align-center">
                    <div>
                      <div class="font-weight-bold text-error">
                        Disable Plan
                      </div>
                      <div class="text-caption text-error">
                        Hide this plan from new customers.
                      </div>
                    </div>
                    <VSwitch
                      v-model="form.is_disable"
                      :true-value="1"
                      :false-value="0"
                      color="error"
                      hide-details
                    />
                  </div>
                </VCard>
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
            {{ dialogMode === 'add' ? 'Save Plan' : 'Update Plan' }}
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>
