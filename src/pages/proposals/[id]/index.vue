<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useApi } from '@/composables/useApi'

definePage({
  meta: {
    layout: 'default',
    title: 'Proposal Details',
  },
})

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const statusLoading = ref(false)
const convertLoading = ref(false)
const convertDialog = ref(false)
const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref('success')

interface ProductItem {
  id: number
  product_id: number
  description: string
  quantity: number
  price: number
  tax: string | null
  discount: number
  line_total: number
  product: { id: number; name: string } | null
}

interface Proposal {
  id: number
  proposal_id: number
  customer_id: number
  issue_date: string
  send_date: string | null
  due_date: string | null
  category_id: number
  status: number
  status_label: string
  discount_apply: number
  notes: string | null
  is_convert: number
  converted_invoice_id: number
  subtotal: number
  total_tax: number
  grand_total: number
  customer: { id: number; name: string; email: string } | null
  creator: { id: number; name: string; email: string } | null
  category: { id: number; name: string } | null
  converted_invoice: { id: number; invoice_id: number } | null
  products: ProductItem[]
  created_at: string
}

const proposal = ref<Proposal | null>(null)

import { $api } from '@/utils/api'

const fetchProposalDetails = async () => {
    try {
        loading.value = true

        const proposalId = route.params.id
        const response = await $api(`/proposals/${proposalId}`)
        const data = response.data

        proposal.value = {
            id: data.id,
            proposal_id: data.proposal_id || `#PROP${String(data.id).padStart(5, '0')}`,
            customer_name: data.customer?.name || 'N/A',
            issue_date: data.issue_date,
            due_date: data.send_date || data.due_date || '', // Mapping to valid until
            status: data.status,
            subtotal: data.subtotal || 0,
            total_tax: data.total_tax || 0,
            grand_total: data.total_amount || 0,
            notes: data.notes || '',
            items: (data.items || []).map((item: any) => ({
                id: item.id,
                description: item.product?.name || item.name || 'N/A',
                quantity: item.quantity,
                price: item.price,
                tax_amount: (item.price * item.quantity) * (item.tax / 100),
                total: (item.price * item.quantity) * (1 + (item.tax / 100)),
            })),
        }
    }
    catch (error) {
        console.error('Error fetching proposal details:', error)
    }
    finally {
        loading.value = false
    }
}

onMounted(() => {
  fetchProposalDetails()
})

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    Draft: 'secondary',
    Sent: 'info',
    Accepted: 'success',
    Declined: 'error',
  }

  return map[status] || 'primary'
}

const headers = [
  { title: 'Product/Service', key: 'description' },
  { title: 'Qty', key: 'quantity', align: 'center' as const },
  { title: 'Price', key: 'price' },
  { title: 'Tax %', key: 'tax' },
  { title: 'Total', key: 'line_total', align: 'end' as const },
]

// Status workflow actions
const canSend = computed(() => proposal.value?.status === 0) // Draft
const canAccept = computed(() => proposal.value?.status === 1) // Sent
const canDecline = computed(() => proposal.value?.status === 1) // Sent
const canReopen = computed(() => proposal.value?.status === 3) // Declined
const canConvert = computed(() => proposal.value?.status === 2 && !proposal.value?.is_convert) // Accepted & not converted

const updateStatus = async (newStatus: number, label: string) => {
  if (!proposal.value) return

  statusLoading.value = true
  try {
    const { data, error } = await useApi(`/proposals/${proposal.value.id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status: newStatus }),
      headers: { 'Content-Type': 'application/json' },
    }).json()

    if (error.value) {
      const errData = data.value
      showSnackbar(errData?.message || `Failed to mark as ${label}`, 'error')
      return
    }

    showSnackbar(`Proposal marked as ${label}`, 'success')
    await fetchProposalDetails()
  }
  catch (err) {
    console.error('Error updating status:', err)
    showSnackbar(`Failed to mark as ${label}`, 'error')
  }
  finally {
    statusLoading.value = false
  }
}

const convertToInvoice = async () => {
  if (!proposal.value) return

  convertLoading.value = true
  try {
    const { data, error } = await useApi(`/proposals/${proposal.value.id}/convert-to-invoice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }).json()

    if (error.value) {
      const errData = data.value
      showSnackbar(errData?.message || 'Failed to convert to invoice', 'error')
      return
    }

    const result = data.value
    showSnackbar('Proposal converted to invoice successfully!', 'success')
    convertDialog.value = false

    // Redirect to the new invoice
    setTimeout(() => {
      router.push(`/invoices/${result.invoice_id}`)
    }, 1500)
  }
  catch (err) {
    console.error('Error converting to invoice:', err)
    showSnackbar('Failed to convert to invoice', 'error')
  }
  finally {
    convertLoading.value = false
  }
}

const showSnackbar = (text: string, color: string = 'success') => {
  snackbarText.value = text
  snackbarColor.value = color
  snackbar.value = true
}

const formatProposalNumber = (id: number) => {
  return `#PROP${String(id).padStart(5, '0')}`
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Proposal {{ proposal ? formatProposalNumber(proposal.proposal_id) : '' }}
        </h2>
        <p
          v-if="proposal"
          class="text-body-2 text-medium-emphasis"
        >
          Created {{ proposal.created_at }}
        </p>
      </div>
      <div class="d-flex gap-2 flex-wrap">
        <VBtn
          v-if="proposal && !proposal.is_convert"
          color="warning"
          variant="tonal"
          prepend-icon="tabler-edit"
          :to="`/proposals/${proposal.id}/edit`"
        >
          Edit
        </VBtn>
        <VBtn
          color="secondary"
          variant="tonal"
          prepend-icon="tabler-arrow-left"
          to="/proposals"
        >
          Back
        </VBtn>
      </div>
    </div>

    <!-- Content Skeleton -->
    <VRow v-if="loading">
      <VCol
        cols="12"
        class="text-center py-12"
      >
        <VProgressCircular
          indeterminate
          color="primary"
        />
      </VCol>
    </VRow>

    <div v-else-if="proposal">
      <!-- Approval Workflow Actions -->
      <VCard class="mb-6">
        <VCardText>
          <div class="d-flex align-center justify-space-between flex-wrap gap-4">
            <div class="d-flex align-center gap-3">
              <span class="text-body-1 font-weight-medium">Current Status:</span>
              <VChip
                :color="getStatusColor(proposal.status_label)"
                size="large"
                class="text-uppercase font-weight-bold"
              >
                {{ proposal.status_label }}
              </VChip>
              <VChip
                v-if="proposal.is_convert"
                color="success"
                variant="outlined"
                size="small"
              >
                <VIcon
                  start
                  icon="tabler-check"
                />
                Converted to Invoice
              </VChip>
            </div>

            <div class="d-flex gap-2 flex-wrap">
              <!-- Send: Draft -> Sent -->
              <VBtn
                v-if="canSend"
                color="info"
                variant="tonal"
                prepend-icon="tabler-send"
                :loading="statusLoading"
                @click="updateStatus(1, 'Sent')"
              >
                Mark as Sent
              </VBtn>

              <!-- Accept: Sent -> Accepted -->
              <VBtn
                v-if="canAccept"
                color="success"
                prepend-icon="tabler-check"
                :loading="statusLoading"
                @click="updateStatus(2, 'Accepted')"
              >
                Accept
              </VBtn>

              <!-- Decline: Sent -> Declined -->
              <VBtn
                v-if="canDecline"
                color="error"
                variant="tonal"
                prepend-icon="tabler-x"
                :loading="statusLoading"
                @click="updateStatus(3, 'Declined')"
              >
                Decline
              </VBtn>

              <!-- Reopen: Declined -> Draft -->
              <VBtn
                v-if="canReopen"
                color="secondary"
                variant="tonal"
                prepend-icon="tabler-rotate"
                :loading="statusLoading"
                @click="updateStatus(0, 'Draft')"
              >
                Re-open as Draft
              </VBtn>

              <!-- Convert to Invoice: Accepted & Not Converted -->
              <VBtn
                v-if="canConvert"
                color="primary"
                prepend-icon="tabler-file-invoice"
                @click="convertDialog = true"
              >
                Convert to Invoice
              </VBtn>

              <!-- View Converted Invoice -->
              <VBtn
                v-if="proposal.is_convert && proposal.converted_invoice_id"
                color="primary"
                variant="tonal"
                prepend-icon="tabler-file-invoice"
                :to="`/invoices/${proposal.converted_invoice_id}`"
              >
                View Invoice
              </VBtn>
            </div>
          </div>
        </VCardText>
      </VCard>

      <!-- Customer & Summary Cards -->
      <VRow>
        <VCol
          cols="12"
          md="4"
        >
          <VCard class="h-100">
            <VCardText>
              <h6 class="text-h6 mb-4">
                Customer Details
              </h6>
              <div class="d-flex align-center gap-3 mb-4">
                <VAvatar
                  color="primary"
                  variant="tonal"
                >
                  <span class="font-weight-bold">{{ proposal.customer?.name?.charAt(0) || '?' }}</span>
                </VAvatar>
                <div>
                  <h6 class="text-subtitle-1 font-weight-bold">
                    {{ proposal.customer?.name || 'Unknown' }}
                  </h6>
                  <span class="text-body-2 text-medium-emphasis">{{ proposal.customer?.email || '' }}</span>
                </div>
              </div>
            </VCardText>
          </VCard>
        </VCol>

        <VCol
          cols="12"
          md="8"
        >
          <VCard class="h-100">
            <VCardText>
              <VRow>
                <VCol
                  cols="6"
                  sm="3"
                >
                  <div class="text-caption text-medium-emphasis">
                    Issue Date
                  </div>
                  <div class="font-weight-medium mt-1">
                    {{ proposal.issue_date || 'N/A' }}
                  </div>
                </VCol>
                <VCol
                  cols="6"
                  sm="3"
                >
                  <div class="text-caption text-medium-emphasis">
                    Valid Until
                  </div>
                  <div class="font-weight-medium mt-1">
                    {{ proposal.due_date || 'N/A' }}
                  </div>
                </VCol>
                <VCol
                  cols="6"
                  sm="3"
                >
                  <div class="text-caption text-medium-emphasis">
                    Category
                  </div>
                  <div class="font-weight-medium mt-1">
                    {{ proposal.category?.name || 'N/A' }}
                  </div>
                </VCol>
                <VCol
                  cols="6"
                  sm="3"
                >
                  <div class="text-caption text-medium-emphasis">
                    Grand Total
                  </div>
                  <div class="font-weight-bold text-primary mt-1 text-h6">
                    ₱{{ proposal.grand_total?.toFixed(2) || '0.00' }}
                  </div>
                </VCol>
              </VRow>
            </VCardText>
          </VCard>
        </VCol>
      </VRow>

      <!-- Products Table -->
      <VCard class="mt-6">
        <VCardTitle>Products & Services Details</VCardTitle>
        <VDataTable
          :headers="headers as any"
          :items="proposal.products || []"
          :items-per-page="-1"
          hide-default-footer
          class="elevation-0 border-t"
        >
          <template #item.description="{ item }">
            <div>
              <span class="font-weight-medium">{{ item.product?.name || item.description || 'N/A' }}</span>
              <div
                v-if="item.description && item.product?.name && item.description !== item.product.name"
                class="text-body-2 text-medium-emphasis"
              >
                {{ item.description }}
              </div>
            </div>
          </template>
          <template #item.quantity="{ item }">
            {{ item.quantity }}
          </template>
          <template #item.price="{ item }">
            ₱{{ item.price?.toFixed(2) }}
          </template>
          <template #item.tax="{ item }">
            {{ item.tax ? `${item.tax}%` : '0%' }}
          </template>
          <template #item.line_total="{ item }">
            <span class="font-weight-bold">₱{{ item.line_total?.toFixed(2) }}</span>
          </template>
        </VDataTable>

        <VDivider />

        <div class="d-flex justify-end pa-6 bg-var-theme-surface">
          <div style="min-width: 300px;">
            <div class="d-flex justify-space-between mb-2">
              <span class="text-body-1">Subtotal:</span>
              <span class="text-body-1 font-weight-medium">₱{{ proposal.subtotal?.toFixed(2) }}</span>
            </div>
            <div class="d-flex justify-space-between mb-2">
              <span class="text-body-1">Total Tax:</span>
              <span class="text-body-1 font-weight-medium">₱{{ proposal.total_tax?.toFixed(2) }}</span>
            </div>
            <VDivider class="my-3" />
            <div class="d-flex justify-space-between align-center">
              <span class="text-h6 font-weight-bold">Grand Total:</span>
              <span class="text-h5 font-weight-bold text-primary">₱{{ proposal.grand_total?.toFixed(2) }}</span>
            </div>
          </div>
        </div>
      </VCard>

      <!-- Notes -->
      <VCard
        v-if="proposal.notes"
        class="mt-6"
      >
        <VCardTitle>Notes / Terms</VCardTitle>
        <VCardText class="text-body-1">
          {{ proposal.notes }}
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
          Proposal not found.
        </VAlert>
      </VCol>
    </VRow>

    <!-- Convert to Invoice Dialog -->
    <VDialog
      v-model="convertDialog"
      max-width="500"
    >
      <VCard>
        <VCardTitle class="text-h5 pa-6">
          <VIcon
            start
            icon="tabler-file-invoice"
            color="primary"
          />
          Convert to Invoice
        </VCardTitle>
        <VCardText>
          <p class="text-body-1 mb-4">
            This will create a new <strong>Draft Invoice</strong> from this proposal with:
          </p>
          <ul class="ml-4 mb-4">
            <li>All line items copied from this proposal</li>
            <li>Same customer and category</li>
            <li>Reference number linked to this proposal</li>
          </ul>
          <VAlert
            color="info"
            variant="tonal"
            icon="tabler-info-circle"
            density="compact"
          >
            The proposal will be marked as converted and can no longer be edited.
          </VAlert>
        </VCardText>
        <VCardActions class="pa-6 pt-0">
          <VSpacer />
          <VBtn
            color="secondary"
            variant="tonal"
            @click="convertDialog = false"
          >
            Cancel
          </VBtn>
          <VBtn
            color="primary"
            :loading="convertLoading"
            @click="convertToInvoice"
          >
            Convert Now
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Snackbar -->
    <VSnackbar
      v-model="snackbar"
      :color="snackbarColor"
      :timeout="3000"
    >
      {{ snackbarText }}
    </VSnackbar>
  </div>
</template>
