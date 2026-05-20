<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useApi } from '@/composables/useApi'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'
import { useModulePermission } from '@/composables/useModulePermission'

definePage({
  meta: {
    layout: 'default',
    title: 'View Contract',
    navActiveLink: 'contracts',
  },
})

const { canManage } = useModulePermission('contract')
const router = useRouter()
const route = useRoute()
const contractId = route.params.id

const loading = ref(true)
const isDeleting = ref(false)
const isConfirmDialogVisible = ref(false)

const contract = ref({
  subject: '',
  customer_name: '',
  type_name: '',
  value: 0,
  start_date: '',
  end_date: '',
  edit_status: '',
  description: '',
  notes: '',
  created_at: '',
})

const fetchContract = async () => {
  loading.value = true
  try {
    const { data, error } = await useApi(`/contracts/${contractId}`).get().json()

    if (!error.value && data.value) {
      const item = data.value.data

      contract.value = {
        subject: item.subject,
        customer_name: item.customer_data?.name || 'N/A',
        type_name: item.type_data?.name || 'N/A',
        value: item.value,
        start_date: item.start_date,
        end_date: item.end_date,
        edit_status: item.edit_status,
        description: item.description,
        notes: item.notes,
        created_at: item.created_at,
      }
    }
  }
  catch (e) {
    console.error(e)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchContract()
})

const handleDelete = async (confirmed: boolean) => {
  if (!confirmed)
    return

  isDeleting.value = true
  try {
    const { error } = await useApi(`/contracts/${contractId}`).delete().json()
    if (!error.value)
      router.push('/contracts')
  }
  catch (e) {
    console.error('Delete error:', e)
  }
  finally {
    isDeleting.value = false
  }
}

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    accepted: 'success',
    declined: 'error',
  }

  return map[status] || 'secondary'
}
</script>

<template>
  <div>
    <div class="d-flex align-end justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          {{ contract.subject || 'View Contract' }}
        </h2>
        <div class="d-flex align-center gap-2">
          <RouterLink
            to="/contracts"
            class="text-primary text-decoration-none font-weight-medium"
          >
            Contracts
          </RouterLink>
          <span class="text-medium-emphasis">/</span>
          <span class="text-medium-emphasis">{{ contract.subject }}</span>
        </div>
      </div>
      <div class="d-flex gap-3">
        <VBtn
          variant="tonal"
          color="secondary"
          prepend-icon="tabler-arrow-left"
          to="/contracts"
        >
          Back
        </VBtn>

        <VBtn
          color="primary"
          append-icon="tabler-chevron-down"
        >
          Action
          <VMenu activator="parent">
            <VList>
              <VListItem
                v-if="canManage"
                :to="`/contracts/${contractId}/edit`"
              >
                <template #prepend>
                  <VIcon icon="tabler-edit" />
                </template>
                <VListItemTitle>Edit</VListItemTitle>
              </VListItem>
              <VListItem
                v-if="canManage"
                color="error"
                @click="isConfirmDialogVisible = true"
              >
                <template #prepend>
                  <VIcon icon="tabler-trash" />
                </template>
                <VListItemTitle>Delete</VListItemTitle>
              </VListItem>
            </VList>
          </VMenu>
        </VBtn>
      </div>
    </div>

    <!-- Confirm Dialog -->
    <ConfirmDialog
      v-model:is-dialog-visible="isConfirmDialogVisible"
      confirmation-question="Are you sure you want to delete this contract?"
      confirm-title="Deleted!"
      confirm-msg="Contract has been deleted successfully."
      cancel-title="Cancelled"
      cancel-msg="Contract deletion cancelled."
      @confirm="handleDelete"
    />

    <VRow
      v-if="loading"
      justify="center"
      class="mt-10"
    >
      <VProgressCircular
        indeterminate
        color="primary"
      />
    </VRow>

    <VRow v-else>
      <VCol
        cols="12"
        md="8"
      >
        <!-- Main Details -->
        <VCard class="mb-6">
          <VCardTitle class="px-6 py-4 border-b d-flex justify-space-between align-center">
            Contract Details
            <VChip
              :color="getStatusColor(contract.edit_status)"
              size="small"
              class="text-capitalize font-weight-bold"
            >
              {{ contract.edit_status }}
            </VChip>
          </VCardTitle>
          <VCardText class="pa-6">
            <VRow>
              <VCol
                cols="12"
                sm="6"
              >
                <div class="text-caption text-medium-emphasis mb-1">
                  Customer
                </div>
                <div class="text-body-1 font-weight-medium">
                  {{ contract.customer_name }}
                </div>
              </VCol>
              <VCol
                cols="12"
                sm="6"
              >
                <div class="text-caption text-medium-emphasis mb-1">
                  Contract Type
                </div>
                <div class="text-body-1 font-weight-medium">
                  {{ contract.type_name }}
                </div>
              </VCol>
              <VCol
                cols="12"
                sm="6"
              >
                <div class="text-caption text-medium-emphasis mb-1">
                  Value
                </div>
                <div class="text-body-1 font-weight-medium">
                  ₱{{
                    Number(contract.value).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                </div>
              </VCol>
              <VCol
                cols="12"
                sm="6"
              >
                <div class="text-caption text-medium-emphasis mb-1">
                  Duration
                </div>
                <div class="text-body-1 font-weight-medium">
                  {{ contract.start_date }} to {{
                    contract.end_date }}
                </div>
              </VCol>
              <VCol cols="12">
                <VDivider class="my-4" />
              </VCol>
              <VCol cols="12">
                <div class="text-caption text-medium-emphasis mb-1">
                  Description
                </div>
                <div class="text-body-1">
                  {{ contract.description || 'No description provided.' }}
                </div>
              </VCol>
            </VRow>
          </VCardText>
        </VCard>
      </VCol>

      <VCol
        cols="12"
        md="4"
      >
        <!-- Meta Info -->
        <VCard class="mb-6">
          <VCardTitle class="px-6 py-4 border-b">
            Additional Info
          </VCardTitle>
          <VCardText class="pa-6">
            <div class="mb-4">
              <div class="text-caption text-medium-emphasis mb-1">
                Created At
              </div>
              <div class="text-body-2">
                {{ new Date(contract.created_at).toLocaleString() }}
              </div>
            </div>
            <div>
              <div class="text-caption text-medium-emphasis mb-1">
                Private Notes
              </div>
              <div class="text-body-2 bg-var-theme-background pa-3 rounded">
                {{ contract.notes || 'No private notes.' }}
              </div>
            </div>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>
  </div>
</template>
