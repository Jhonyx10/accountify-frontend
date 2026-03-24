<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

definePage({
  meta: {
    layout: 'default',
    title: 'Proposal Details',
  },
})

const route = useRoute()
const loading = ref(true)

interface LineItem {
  id: number
  description: string
  quantity: number
  price: number
  tax_amount: number
  total: number
}

interface Proposal {
  id: number
  proposal_id: string
  customer_name: string
  issue_date: string
  due_date: string
  status: string
  subtotal: number
  total_tax: number
  grand_total: number
  notes: string
  items: LineItem[]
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
  { title: 'Item', key: 'description' },
  { title: 'Qty', key: 'quantity' },
  { title: 'Price', key: 'price' },
  { title: 'Tax', key: 'tax_amount' },
  { title: 'Total', key: 'total', align: 'end' },
]
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Proposal {{ proposal?.proposal_id || '' }}
        </h2>
      </div>
      <div class="d-flex gap-4">
        <VBtn
          v-if="proposal"
          color="warning"
          variant="tonal"
          prepend-icon="tabler-edit"
          :to="`/proposals/${proposal.id}/edit`"
        >
          Edit
        </VBtn>
        <VBtn
          v-if="proposal"
          color="info"
          variant="tonal"
          prepend-icon="tabler-printer"
        >
          Print/PDF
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
        class="text-center"
      >
        <VProgressCircular
          indeterminate
          color="primary"
        />
      </VCol>
    </VRow>

    <div v-else-if="proposal">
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
                  <span class="font-weight-bold">{{ proposal.customer_name.charAt(0) }}</span>
                </VAvatar>
                <div>
                  <h6 class="text-subtitle-1 font-weight-bold">
                    {{ proposal.customer_name }}
                  </h6>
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
                    Status
                  </div>
                  <VChip
                    :color="getStatusColor(proposal.status)"
                    size="small"
                    class="text-uppercase mt-1"
                  >
                    {{ proposal.status }}
                  </VChip>
                </VCol>
                <VCol
                  cols="6"
                  sm="3"
                >
                  <div class="text-caption text-medium-emphasis">
                    Issue Date
                  </div>
                  <div class="font-weight-medium mt-1">
                    {{ proposal.issue_date }}
                  </div>
                </VCol>
                <VCol
                  cols="6"
                  sm="3"
                >
                  <div class="text-caption text-medium-emphasis">
                    Due Date
                  </div>
                  <div class="font-weight-medium mt-1">
                    {{ proposal.due_date }}
                  </div>
                </VCol>
                <VCol
                  cols="6"
                  sm="3"
                >
                  <div class="text-caption text-medium-emphasis">
                    Grand Total
                  </div>
                  <div class="font-weight-bold text-primary mt-1">
                    ₱{{ proposal.grand_total.toFixed(2) }}
                  </div>
                </VCol>
              </VRow>
            </VCardText>
          </VCard>
        </VCol>
      </VRow>

      <VCard class="mt-6">
        <VCardTitle>Products & Services Details</VCardTitle>
        <VDataTable
          :headers="headers as any"
          :items="proposal.items"
          :items-per-page="-1"
          hide-default-footer
          class="elevation-0 border-t"
        >
          <template #item.price="{ item }">
            ₱{{ item.price.toFixed(2) }}
          </template>
          <template #item.tax_amount="{ item }">
            ₱{{ item.tax_amount.toFixed(2) }}
          </template>
          <template #item.total="{ item }">
            ₱{{ item.total.toFixed(2) }}
          </template>
        </VDataTable>

        <VDivider />

        <div class="d-flex justify-end pa-6 bg-var-theme-surface">
          <div style="min-width: 300px;">
            <div class="d-flex justify-space-between mb-2">
              <span class="text-body-1">Subtotal:</span>
              <span class="text-body-1 font-weight-medium">₱{{ proposal.subtotal.toFixed(2) }}</span>
            </div>
            <div class="d-flex justify-space-between mb-2">
              <span class="text-body-1">Total Tax:</span>
              <span class="text-body-1 font-weight-medium">₱{{ proposal.total_tax.toFixed(2) }}</span>
            </div>
            <VDivider class="my-3" />
            <div class="d-flex justify-space-between align-center">
              <span class="text-h6 font-weight-bold">Grand Total:</span>
              <span class="text-h5 font-weight-bold text-primary">₱{{ proposal.grand_total.toFixed(2) }}</span>
            </div>
          </div>
        </div>
      </VCard>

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
  </div>
</template>
