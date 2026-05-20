<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'
import { useModulePermission } from '@/composables/useModulePermission'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'

definePage({
  meta: {
    layout: 'default',
    title: 'Company Details',
  },
})

const { canManage } = useModulePermission('companies')
const route = useRoute()
const router = useRouter()
const loading = ref(true)

interface Plan {
  id: number
  name: string
  price: string
  max_users: number
  max_customers: number
  max_venders: number
  enable_chatgpt: string
  image: string
}

interface Company {
  id: number
  name: string
  email: string
  contact: string
  tax_number: string
  website: string
  address: string
  city: string
  state: string
  country: string
  zip: string
  status: string
  created_at: string
  current_plan: Plan
}

// Mock associated users for this company
interface CompanyUser {
  id: number
  name: string
  email: string
  role: string
}

const company = ref<any>(null)
const users = ref<any[]>([])
const usage = ref<any>({})
const billingHistory = ref<any[]>([])

const snackbar = ref({
  show: false,
  text: '',
  color: 'success',
})

const isConfirmDialogVisible = ref(false)
const confirmMessage = ref('')
const confirmCallback = ref<(() => Promise<void>) | null>(null)

const showSnackbar = (text: string, color: string = 'success') => {
  snackbar.value = { show: true, text, color }
}

const handleConfirm = async (confirmed: boolean) => {
  if (confirmed && confirmCallback.value)
    await confirmCallback.value()

  confirmCallback.value = null
  isConfirmDialogVisible.value = false
}

const fetchCompanyDetails = async () => {
  try {
    loading.value = true

    const companyId = route.params.id

    const response = await $api(`/companies/${companyId}`)

    company.value = response.data
    users.value = response.company_users || []
    usage.value = response.usage || {}
    billingHistory.value = response.billing_history || []
  }
  catch (error) {
    console.error('Error fetching company details:', error)
  }
  finally {
    loading.value = false
  }
}

const handleDelete = () => {
  confirmMessage.value = 'Are you sure you want to delete this company? This action will soft-delete the record.'
  confirmCallback.value = async () => {
    try {
      await $api(`/companies/${company.value.id}`, { method: 'DELETE' })
      router.push('/companies')
      showSnackbar('Company deleted successfully')
    }
    catch (error: any) {
      console.error('Error deleting company:', error)
      showSnackbar(error?.response?._data?.message || 'Failed to delete company', 'error')
    }
  }
  isConfirmDialogVisible.value = true
}

const handleSuspend = () => {
  confirmMessage.value = 'Are you sure you want to suspend this company? Users will not be able to login.'
  confirmCallback.value = async () => {
    try {
      await $api(`/companies/${company.value.id}/suspend`, { method: 'POST' })
      fetchCompanyDetails()
      showSnackbar('Company suspended successfully')
    }
    catch (error: any) {
      console.error('Error suspending company:', error)
      showSnackbar(error?.response?._data?.message || 'Failed to suspend company', 'error')
    }
  }
  isConfirmDialogVisible.value = true
}

const handleActivate = async () => {
  try {
    await $api(`/companies/${company.value.id}/activate`, { method: 'POST' })
    fetchCompanyDetails()
    showSnackbar('Company activated successfully')
  }
  catch (error: any) {
    console.error('Error activating company:', error)
    showSnackbar(error?.response?._data?.message || 'Failed to activate company', 'error')
  }
}

const handleImpersonate = () => {
  confirmMessage.value = 'You are about to impersonate this company admin. Proceed?'
  confirmCallback.value = async () => {
    try {
      const companyId = route.params.id
      const response = await $api(`/companies/${companyId}/impersonate`, { method: 'POST' })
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
  }
  isConfirmDialogVisible.value = true
}

onMounted(() => {
  fetchCompanyDetails()
})

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    Active: 'success',
    Inactive: 'warning',
    Suspended: 'error',
  }

  return map[status] || 'primary'
}

const formatQuota = (used: number, max: number) => {
  if (max < 0)
    return `${used} / Unlimited`

  return `${used} / ${max}`
}

const getQuotaProgress = (used: number, max: number) => {
  if (max <= 0)
    return 0

  return (used / max) * 100
}

const userHeaders = [
  { title: 'User Name', key: 'name' },
  { title: 'Email', key: 'email' },
  { title: 'Role', key: 'role' },
]

const billingHeaders = [
  { title: 'Order ID', key: 'order_id' },
  { title: 'Date', key: 'created_at' },
  { title: 'Amount', key: 'price' },
  { title: 'Status', key: 'payment_status' },
]
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Company Profile
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          View tenant details and associated users
        </p>
      </div>
      <div class="d-flex gap-4">
        <VMenu v-if="company">
          <template #activator="{ props }">
            <VBtn
              color="primary"
              v-bind="props"
              append-icon="tabler-chevron-down"
            >
              Actions
            </VBtn>
          </template>

          <VList>
            <VListItem
              v-if="canManage"
              :to="`/companies/${company.id}/edit`"
              prepend-icon="tabler-edit"
            >
              <VListItemTitle>Edit Profile</VListItemTitle>
            </VListItem>

            <VListItem
              v-if="company.status === 'Active'"
              prepend-icon="tabler-player-pause"
              base-color="secondary"
              @click="handleSuspend"
            >
              <VListItemTitle>Suspend</VListItemTitle>
            </VListItem>

            <VListItem
              v-else
              prepend-icon="tabler-player-play"
              base-color="success"
              @click="handleActivate"
            >
              <VListItemTitle>Activate</VListItemTitle>
            </VListItem>

            <VListItem
              prepend-icon="tabler-user-share"
              @click="handleImpersonate"
            >
              <VListItemTitle>Impersonate</VListItemTitle>
            </VListItem>

            <VDivider class="my-2" />

            <VListItem
              v-if="canManage"
              prepend-icon="tabler-trash"
              base-color="error"
              @click="handleDelete"
            >
              <VListItemTitle>Delete</VListItemTitle>
            </VListItem>
          </VList>
        </VMenu>

        <VBtn
          color="secondary"
          variant="tonal"
          prepend-icon="tabler-arrow-left"
          to="/companies"
        >
          Back
        </VBtn>
      </div>
    </div>

    <!-- Content Skeleton -->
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

    <div v-else-if="company">
      <VRow>
        <!-- Top Overview -->
        <VCol
          cols="12"
          md="4"
        >
          <VCard class="h-100 text-center custom-padding">
            <VCardText class="d-flex flex-column align-center justify-center pa-6">
              <VAvatar
                size="100"
                color="primary"
                variant="tonal"
                class="mb-4"
              >
                <span class="text-h2 font-weight-medium">{{ company.name.charAt(0) }}</span>
              </VAvatar>

              <h3 class="text-h5 font-weight-bold mb-1">
                {{ company.name }}
              </h3>
              <div class="text-body-2 text-medium-emphasis mb-4">
                {{ company.email }}
              </div>

              <VChip
                :color="getStatusColor(company.status)"
                size="small"
                class="text-uppercase mb-4"
              >
                {{ company.status }}
              </VChip>

              <VDivider class="w-100 mb-4" />

              <div class="w-100 text-left">
                <div class="d-flex align-center mb-2">
                  <VIcon
                    icon="tabler-phone"
                    size="20"
                    color="secondary"
                    class="mr-2"
                  />
                  <span class="text-body-2">{{ company.contact }}</span>
                </div>
                <div
                  v-if="company.website"
                  class="d-flex align-center mb-2"
                >
                  <VIcon
                    icon="tabler-world"
                    size="20"
                    color="secondary"
                    class="mr-2"
                  />
                  <a
                    :href="company.website"
                    target="_blank"
                    class="text-body-2 text-decoration-none text-primary"
                  >{{
                    company.website }}</a>
                </div>
                <div class="d-flex align-center">
                  <VIcon
                    icon="tabler-calendar"
                    size="20"
                    color="secondary"
                    class="mr-2"
                  />
                  <span class="text-body-2">Joined:
                    <AppDateTime :date="company.created_at" />
                  </span>
                </div>
              </div>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Company Data -->
        <VCol
          cols="12"
          md="8"
        >
          <VCard
            title="Headquarters Info"
            class="mb-6"
          >
            <VCardText class="pa-6">
              <VRow no-gutters>
                <VCol
                  cols="12"
                  sm="5"
                  class="pe-sm-6 mb-6 mb-sm-0"
                >
                  <div class="d-flex align-center mb-1">
                    <VIcon
                      icon="tabler-id"
                      size="18"
                      class="me-2 text-medium-emphasis"
                    />
                    <span class="text-overline text-medium-emphasis font-weight-bold">Identification</span>
                  </div>

                  <div class="ps-7">
                    <div class="text-caption text-medium-emphasis">
                      Tax/Registration Number
                    </div>
                    <div class="text-h6 font-weight-bold text-high-emphasis mt-1">
                      {{ company.tax_number || 'N/A' }}
                    </div>
                  </div>
                </VCol>

                <VDivider
                  vertical
                  class="d-none d-sm-block mx-2"
                />

                <VCol
                  cols="12"
                  sm="6"
                  class="ps-sm-8"
                >
                  <div class="d-flex align-center mb-2">
                    <VIcon
                      icon="tabler-map-pin"
                      size="18"
                      class="me-2 text-medium-emphasis"
                    />
                    <span class="text-overline text-medium-emphasis font-weight-bold">Business Address</span>
                  </div>

                  <div class="ps-7">
                    <div class="text-body-1 font-weight-medium line-height-base">
                      {{ company.address }}
                    </div>
                    <div class="text-body-2 text-medium-emphasis mt-1">
                      {{ company.city }}, {{ company.state }} {{ company.zip }}
                    </div>
                    <div class="text-body-2 text-primary font-weight-bold mt-1">
                      {{ company.country }}
                    </div>
                  </div>
                </VCol>
              </VRow>
            </VCardText>
          </VCard>
          <!-- Active Plan & Quotas -->
          <VCard
            v-if="company.current_plan"
            title="Active Plan & Usage Quotas"
            class="mb-6 border border-success text-success bg-green-200"
            variant="tonal"
          >
            <VCardText>
              <div class="d-flex align-center justify-space-between mb-4">
                <div>
                  <div class="text-h6 font-weight-bold">
                    {{ company.current_plan.name }}
                  </div>
                  <div class="text-caption">
                    Expires: {{ company.plan_expire_date || 'N/A' }}
                  </div>
                </div>
                <div class="text-h6 font-weight-bold text-success">
                  ₱{{ Number(company.current_plan.price).toLocaleString('en-US', { minimumFractionDigits: 2 }) }} <span class="text-caption text-medium-emphasis">/ {{ company.current_plan.duration }}</span>
                </div>
              </div>

              <VDivider class="mb-4" />

              <VRow>
                <VCol
                  cols="12"
                  sm="4"
                >
                  <div class="d-flex justify-space-between text-caption mb-1">
                    <span>Users</span>
                    <span class="font-weight-bold">{{ formatQuota(usage.users, company.current_plan.max_users) }}</span>
                  </div>
                  <VProgressLinear
                    :model-value="getQuotaProgress(usage.users, company.current_plan.max_users)"
                    color="primary"
                    height="6"
                    rounded
                  />
                </VCol>

                <VCol
                  cols="12"
                  sm="4"
                >
                  <div class="d-flex justify-space-between text-caption mb-1">
                    <span>Customers</span>
                    <span class="font-weight-bold">{{ formatQuota(usage.customers, company.current_plan.max_customers)
                    }}</span>
                  </div>
                  <VProgressLinear
                    :model-value="getQuotaProgress(usage.customers, company.current_plan.max_customers)"
                    color="success"
                    height="6"
                    rounded
                  />
                </VCol>

                <VCol
                  cols="12"
                  sm="4"
                >
                  <div class="d-flex justify-space-between text-caption mb-1">
                    <span>Vendors</span>
                    <span class="font-weight-bold">{{ formatQuota(usage.venders, company.current_plan.max_venders)
                    }}</span>
                  </div>
                  <VProgressLinear
                    :model-value="getQuotaProgress(usage.venders, company.current_plan.max_venders)"
                    color="warning"
                    height="6"
                    rounded
                  />
                </VCol>
              </VRow>
            </VCardText>
          </VCard>

          <VRow>
            <VCol cols="12">
              <!-- Company Users Table -->
              <VCard
                title="Company Users"
                class="mb-6"
              >
                <VCardText class="pa-0">
                  <VDataTable
                    :headers="userHeaders"
                    :items="users"
                    :items-per-page="3"
                    class="elevation-0"
                  >
                    <template #item.name="{ item }">
                      <span class="font-weight-medium">{{ item.name }}</span>
                    </template>
                    <template #item.role="{ item }">
                      <VChip
                        size="x-small"
                        :color="item.role === 'admin' ? 'primary' : 'secondary'"
                        variant="tonal"
                      >
                        {{ item.role }}
                      </VChip>
                    </template>
                  </VDataTable>
                </VCardText>
                <VDivider />
                <VCardText class="d-flex justify-end p-2">
                  <VBtn
                    v-if="canManage"
                    variant="text"
                    color="primary"
                    size="small"
                    prepend-icon="tabler-plus"
                    to="/users/create"
                  >
                    Add User to Company
                  </VBtn>
                </VCardText>
              </VCard>
            </VCol>

            <VCol cols="12">
              <!-- Billing History -->
              <VCard title="Billing History">
                <VCardText class="pa-0">
                  <VDataTable
                    :headers="billingHeaders"
                    :items="billingHistory"
                    :items-per-page="3"
                    class="elevation-0"
                  >
                    <template #item.created_at="{ item }">
                      <AppDateTime :date="item.created_at" />
                    </template>
                    <template #item.price="{ item }">
                      ₱{{ Number(item.price).toLocaleString('en-US', { minimumFractionDigits: 2 }) }}
                    </template>
                    <template #item.payment_status="{ item }">
                      <VChip
                        size="small"
                        :color="item.payment_status === 'succeeded' ? 'success' : 'warning'"
                        class="text-capitalize"
                      >
                        {{ item.payment_status || 'Pending' }}
                      </VChip>
                    </template>
                  </VDataTable>
                </VCardText>
              </VCard>
            </VCol>
          </VRow>
        </VCol>
      </VRow>
    </div>

    <!-- Error State -->
    <VRow v-else>
      <VCol cols="12">
        <VAlert
          color="error"
          variant="tonal"
          icon="tabler-alert-circle"
        >
          Company not found.
        </VAlert>
      </VCol>
    </VRow>
    <!-- Confirmation Dialog -->
    <VDialog
      v-model="isConfirmDialogOpen"
      max-width="500"
    >
      <VCard>
        <VCardTitle class="text-h5 px-6 py-4">
          {{ confirmTitle }}
        </VCardTitle>
        <VCardText class="px-6 py-4">
          {{ confirmMessage }}
        </VCardText>
        <VCardActions class="px-6 py-4">
          <VSpacer />
          <VBtn
            color="secondary"
            variant="text"
            @click="isConfirmDialogOpen = false"
          >
            Cancel
          </VBtn>
          <VBtn
            :color="confirmColor"
            variant="elevated"
            @click="handleConfirm"
          >
            Confirm
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Snackbar -->
    <VSnackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="3000"
      location="top end"
    >
      {{ snackbar.text }}
      <template #actions>
        <VBtn
          variant="text"
          @click="snackbar.show = false"
        >
          Close
        </VBtn>
      </template>
    </VSnackbar>
    <!-- Confirm Dialog -->
    <ConfirmDialog
      v-model:is-dialog-visible="isConfirmDialogVisible"
      :confirmation-question="confirmMessage"
      @confirm="handleConfirm"
    />
  </div>
</template>
