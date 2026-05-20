<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'
import { useModulePermission } from '@/composables/useModulePermission'

definePage({
  meta: {
    layout: 'default',
    title: 'Transfer Details',
  },
})

const { canManage } = useModulePermission('transfer')
const route = useRoute()
const router = useRouter()
const loading = ref(true)
const deleting = ref(false)
const confirmDelete = ref(false)
const snackbar = ref({ show: false, text: '', color: 'success' })

interface Transfer {
  id: number
  date: string
  reference: string
  from_account: number
  to_account: number
  from_account_name: string
  to_account_name: string
  from_bank_account: { id: number; bank_name: string; holder_name: string; account_number: string } | null
  to_bank_account: { id: number; bank_name: string; holder_name: string; account_number: string } | null
  amount: number
  description: string
  status: string
  journal_entry_id: number | null
  created_at: string
}

const transfer = ref<Transfer | null>(null)

const fetchTransferDetails = async () => {
  try {
    loading.value = true

    const res: any = await $api(`/transfers/${route.params.id}`)

    transfer.value = res.data ?? res
  }
  catch (error) {
    console.error('Error fetching transfer details:', error)
    transfer.value = null
  }
  finally {
    loading.value = false
  }
}

onMounted(fetchTransferDetails)

const handleDelete = async () => {
  if (!confirmDelete.value) {
    confirmDelete.value = true

    return
  }
  try {
    deleting.value = true
    await $api(`/transfers/${route.params.id}`, { method: 'DELETE' })
    snackbar.value = { show: true, text: 'Transfer deleted successfully', color: 'success' }
    setTimeout(() => router.push('/transfers'), 1200)
  }
  catch (error) {
    snackbar.value = { show: true, text: 'Failed to delete transfer', color: 'error' }
  }
  finally {
    deleting.value = false
    confirmDelete.value = false
  }
}

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    Completed: 'success',
    Pending: 'warning',
    Failed: 'error',
  }

  return map[status] || 'primary'
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Transfer Receipt
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          View details of internal account movements
        </p>
      </div>
      <div class="d-flex gap-3">
        <VBtn
          v-if="transfer && !confirmDelete && canManage"
          color="warning"
          variant="tonal"
          prepend-icon="tabler-edit"
          :to="`/transfers/${transfer.id}/edit`"
        >
          Edit
        </VBtn>
        <template v-if="confirmDelete">
          <span class="d-flex align-center text-error text-body-2 me-2">Confirm delete?</span>
          <VBtn
            v-if="canManage"
            color="error"
            :loading="deleting"
            prepend-icon="tabler-check"
            @click="handleDelete"
          >
            Yes, Delete
          </VBtn>
          <VBtn
            variant="tonal"
            @click="confirmDelete = false"
          >
            Cancel
          </VBtn>
        </template>
        <VBtn
          v-else-if="transfer && canManage"
          color="error"
          variant="tonal"
          prepend-icon="tabler-trash"
          @click="confirmDelete = true"
        >
          Delete
        </VBtn>
        <VBtn
          color="secondary"
          variant="tonal"
          prepend-icon="tabler-arrow-left"
          to="/transfers"
        >
          Back
        </VBtn>
      </div>
    </div>

    <!-- Loading -->
    <VRow
      v-if="loading"
      justify="center"
      class="py-10"
    >
      <VProgressCircular
        indeterminate
        color="primary"
      />
    </VRow>

    <div v-else-if="transfer">
      <!-- Status & Amount Banner -->
      <VCard
        class="mb-6"
        border
      >
        <VCardText class="d-flex flex-column flex-sm-row align-center justify-space-between pa-6">
          <div class="d-flex align-center gap-4 mb-4 mb-sm-0">
            <VAvatar
              size="54"
              :color="getStatusColor(transfer.status)"
              variant="tonal"
              rounded
            >
              <VIcon
                :icon="transfer.status === 'Completed' ? 'tabler-check' : (transfer.status === 'Pending' ? 'tabler-clock' : 'tabler-x')"
                size="28"
              />
            </VAvatar>
            <div>
              <h3 class="text-h5 font-weight-bold mb-1">
                ₱{{ transfer.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
              </h3>
              <div class="d-flex align-center gap-2 flex-wrap">
                <span class="text-body-2 text-medium-emphasis">Reference: {{ transfer.reference || `TRF-${transfer.id}`
                }}</span>
                <VChip
                  :color="getStatusColor(transfer.status)"
                  size="x-small"
                  class="text-uppercase"
                >
                  {{ transfer.status }}
                </VChip>
                <VChip
                  v-if="transfer.journal_entry_id"
                  color="info"
                  size="x-small"
                  variant="tonal"
                  prepend-icon="tabler-book"
                >
                  JE Linked
                </VChip>
              </div>
            </div>
          </div>

          <div class="text-sm-right text-center">
            <div class="text-caption text-medium-emphasis text-uppercase font-weight-medium mb-1">
              Transfer Date
            </div>
            <div class="font-weight-medium">
              {{ transfer.date }}
            </div>
          </div>
        </VCardText>
      </VCard>

      <!-- Movement Map -->
      <VCard
        title="Movement Details"
        class="mb-6"
      >
        <VCardText>
          <VRow class="align-center justify-center text-center py-4">
            <!-- From -->
            <VCol
              cols="12"
              md="4"
            >
              <VAvatar
                size="64"
                color="error"
                variant="tonal"
                class="mb-3"
              >
                <VIcon
                  icon="tabler-arrow-up-right"
                  size="32"
                />
              </VAvatar>
              <div class="text-caption text-medium-emphasis mb-1">
                Source Account
              </div>
              <RouterLink
                v-if="transfer.from_bank_account"
                :to="`/bank-accounts/${transfer.from_bank_account.id}`"
                class="text-h6 font-weight-bold text-decoration-none text-primary d-block"
              >
                {{ transfer.from_account_name || transfer.from_bank_account.bank_name }}
              </RouterLink>
              <span
                v-else
                class="text-h6 font-weight-bold"
              >Account #{{ transfer.from_account }}</span>
            </VCol>

            <!-- Separator -->
            <VCol
              cols="12"
              md="2"
              class="d-flex justify-center py-4 py-md-0"
            >
              <div
                class="border d-flex align-center justify-center rounded-circle"
                style="width: 48px; height: 48px;"
              >
                <VIcon
                  icon="tabler-arrows-right"
                  class="text-medium-emphasis d-none d-md-block"
                />
                <VIcon
                  icon="tabler-arrows-down"
                  class="text-medium-emphasis d-block d-md-none"
                />
              </div>
            </VCol>

            <!-- To -->
            <VCol
              cols="12"
              md="4"
            >
              <VAvatar
                size="64"
                color="success"
                variant="tonal"
                class="mb-3"
              >
                <VIcon
                  icon="tabler-arrow-down-left"
                  size="32"
                />
              </VAvatar>
              <div class="text-caption text-medium-emphasis mb-1">
                Destination Account
              </div>
              <RouterLink
                v-if="transfer.to_bank_account"
                :to="`/bank-accounts/${transfer.to_bank_account.id}`"
                class="text-h6 font-weight-bold text-decoration-none text-primary d-block"
              >
                {{ transfer.to_account_name || transfer.to_bank_account.bank_name }}
              </RouterLink>
              <span
                v-else
                class="text-h6 font-weight-bold"
              >Account #{{ transfer.to_account }}</span>
            </VCol>
          </VRow>
        </VCardText>
        <VDivider />
        <VCardText>
          <div class="text-caption text-medium-emphasis mb-1">
            Description / Memo
          </div>
          <p class="text-body-1 mb-0">
            {{ transfer.description || 'No description provided.' }}
          </p>
        </VCardText>
      </VCard>
    </div>

    <!-- Error State -->
    <VRow v-else>
      <VCol cols="12">
        <VAlert
          color="error"
          variant="tonal"
          icon="tabler-alert-circle"
        >
          Transfer record not found.
        </VAlert>
      </VCol>
    </VRow>

    <VSnackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      location="top right"
      timeout="3000"
    >
      {{ snackbar.text }}
    </VSnackbar>
  </div>
</template>
