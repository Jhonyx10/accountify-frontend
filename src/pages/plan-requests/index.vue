<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    title: 'Plan Requests',
  },
})

interface PlanRequest {
  id: number
  user_id: number
  user_name: string
  user_company: string
  plan_id: number
  plan_name: string
  duration: string
  created_at: string
}

const requests = ref<PlanRequest[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedDuration = ref<string | null>(null)

const isApproveConfirmVisible = ref(false)
const isRejectConfirmVisible = ref(false)
const requestToProcess = ref<number | null>(null)

const isMessageDialogVisible = ref(false)
const messageContent = ref('')
const messageTitle = ref('')

const showMessage = (title: string, message: string) => {
  messageTitle.value = title
  messageContent.value = message
  isMessageDialogVisible.value = true
}

const durations = ['monthly', 'yearly']

const headers = [
  { title: 'Company (User)', key: 'user', sortable: false },
  { title: 'Requested Plan', key: 'plan', sortable: false },
  { title: 'Duration', key: 'duration', sortable: true },
  { title: 'Date Requested', key: 'created_at', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch items
const fetchRequests = async () => {
  try {
    loading.value = true
    let url = `/plan-requests?page=${page.value}&per_page=${itemsPerPage.value}`

    if (selectedDuration.value)
      url += `&duration=${selectedDuration.value}`

    const response = await $api(url)

    let data = (response?.data ?? []).map((r: any) => ({
      id: r.id,
      user_id: r.user_id,
      user_name: r.user?.email || 'N/A',
      user_company: r.user?.name || 'Unknown Company',
      plan_id: r.plan_id,
      plan_name: r.plan?.name || 'Unknown Plan',
      duration: r.duration,
      created_at: r.created_at,
    }))

    if (search.value) {
      const q = search.value.toLowerCase()

      data = data.filter((r: any) =>
        r.user_company.toLowerCase().includes(q)
        || r.user_name.toLowerCase().includes(q),
      )
    }

    requests.value = data
    totalItems.value = response?.meta?.total ?? data.length
  }
  catch (error) {
    console.error('Error fetching plan requests:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchRequests()
})

const handleSearch = () => {
  page.value = 1
  fetchRequests()
}

const handleApprove = (id: number) => {
  requestToProcess.value = id
  isApproveConfirmVisible.value = true
}

const confirmApprove = async (confirmed: boolean) => {
  if (confirmed && requestToProcess.value) {
    try {
      await $api(`/plan-requests/${requestToProcess.value}/approve`, { method: 'POST' })
      fetchRequests()
    }
    catch (error: any) {
      console.error('Error approving plan request:', error)
      showMessage('Error', error?.response?._data?.message || 'Failed to approve plan request')
    }
    finally {
      requestToProcess.value = null
    }
  }
}

const handleReject = (id: number) => {
  requestToProcess.value = id
  isRejectConfirmVisible.value = true
}

const confirmReject = async (confirmed: boolean) => {
  if (confirmed && requestToProcess.value) {
    try {
      await $api(`/plan-requests/${requestToProcess.value}`, { method: 'DELETE' })
      fetchRequests()
    }
    catch (error: any) {
      console.error('Error rejecting plan request:', error)
      showMessage('Error', error?.response?._data?.message || 'Failed to reject plan request')
    }
    finally {
      requestToProcess.value = null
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
          Plan Upgrade Requests
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Review and approve manual subscription upgrade requests from companies.
        </p>
      </div>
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
              placeholder="Search company or user..."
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
              v-model="selectedDuration"
              :items="durations"
              label="Duration"
              placeholder="All Durations"
              clearable
              hide-details
              class="text-capitalize"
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
        :items="requests"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchRequests()"
        @update:items-per-page="itemsPerPage = $event; fetchRequests()"
      >
        <template #item.user="{ item }">
          <div class="d-flex flex-column">
            <span class="font-weight-medium text-high-emphasis">{{ item.user_company }}</span>
            <span class="text-caption text-medium-emphasis">{{ item.user_name }}</span>
          </div>
        </template>

        <template #item.plan="{ item }">
          <VChip
            color="primary"
            variant="tonal"
            size="small"
            class="font-weight-medium"
          >
            {{ item.plan_name }}
          </VChip>
        </template>

        <template #item.duration="{ item }">
          <span class="text-capitalize">{{ item.duration }}</span>
        </template>

        <template #item.created_at="{ item }">
          <span>{{ new Date(item.created_at).toLocaleDateString() }}</span>
        </template>

        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-check"
            variant="text"
            size="small"
            color="success"
            class="mr-1"
            title="Approve Upgrade"
            @click="handleApprove(item.id)"
          />
          <VBtn
            icon="tabler-x"
            variant="text"
            size="small"
            color="error"
            title="Reject & Delete"
            @click="handleReject(item.id)"
          />
        </template>
      </VDataTable>
    </VCard>

    <ConfirmDialog
      v-model:is-dialog-visible="isApproveConfirmVisible"
      confirmation-question="Are you sure you want to approve this plan upgrade?"
      @confirm="confirmApprove"
    />

    <ConfirmDialog
      v-model:is-dialog-visible="isRejectConfirmVisible"
      confirmation-question="Are you sure you want to reject this plan upgrade entirely?"
      @confirm="confirmReject"
    />

    <MessageDialog
      v-model:is-dialog-visible="isMessageDialogVisible"
      :title="messageTitle"
      :message="messageContent"
      color="error"
      icon="tabler-alert-circle"
    />
  </div>
</template>
