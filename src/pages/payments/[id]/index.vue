<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { $api } from '@/utils/api'

definePage({
  meta: {
    layout: 'default',
    title: 'Payment Details',
  },
})

const { canManage } = useModulePermission('payment')
const route = useRoute()
const loading = ref(true)

interface Payment {
  id: number
  date: string
  amount: number
  account: string
  account_id: number
  vendor: string | null
  vendor_id: number | null
  bill_number: string | null
  bill_id: number | null
  category: string
  reference: string
  description: string
  payment_method: string
  created_at: string
}

const payment = ref<Payment | null>(null)

const fetchPaymentDetails = async () => {
  try {
    loading.value = true

    const paymentId = route.params.id

    const response = await $api(`/payments/${paymentId}`)
    const data = response.data

    payment.value = {
      id: data.id,
      date: data.date,
      amount: data.amount,
      account: data.account ? data.account.bank_name : 'N/A',
      account_id: data.account_id,
      vendor: data.vender ? data.vender.name : null,
      vendor_id: data.vender_id,
      bill_number: data.bill ? `BILL-${String(data.bill.bill_id).padStart(4, '0')}` : null,
      bill_id: data.bill_id,
      category: data.category_id || 'Other',
      reference: data.reference || `PAY-${data.id}`,
      description: data.description || '',
      payment_method: data.payment_method || 'Bank Transfer',
      created_at: data.created_at,
    }
  }
  catch (error) {
    console.error('Error fetching payment details:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchPaymentDetails()
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Payment Receipt
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          View details of an outgoing transaction
        </p>
      </div>
      <div class="d-flex gap-4">
        <VBtn
          v-if="payment && canManage"
          color="warning"
          variant="tonal"
          prepend-icon="tabler-edit"
          :to="`/payments/${payment.id}/edit`"
        >
          Edit Record
        </VBtn>
        <VBtn
          color="secondary"
          variant="tonal"
          prepend-icon="tabler-arrow-left"
          to="/payments"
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

    <div v-else-if="payment">
      <VRow>
        <VCol
          cols="12"
          md="4"
        >
          <!-- Summary Card -->
          <VCard class="h-100 text-center custom-padding border bg-var-theme-surface">
            <VCardText class="pa-6">
              <VAvatar
                size="64"
                color="error"
                variant="tonal"
                class="mb-4"
              >
                <VIcon
                  icon="tabler-cash-banknote"
                  size="32"
                />
              </VAvatar>

              <div class="text-caption text-medium-emphasis text-uppercase font-weight-medium mb-1">
                Total
                Paid
              </div>
              <h3 class="text-h3 font-weight-bold text-error mb-2">
                -₱{{ payment.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
              </h3>

              <VChip
                color="warning"
                size="small"
                variant="tonal"
                class="mb-6"
              >
                {{ payment.category }}
              </VChip>

              <VDivider class="mb-4" />

              <div class="text-left">
                <div class="d-flex justify-space-between mb-3">
                  <span class="text-medium-emphasis">Date of Payment</span>
                  <span class="font-weight-medium">{{ payment.date }}</span>
                </div>
                <div class="d-flex justify-space-between mb-3">
                  <span class="text-medium-emphasis">Reference</span>
                  <span class="font-weight-medium">{{ payment.reference }}</span>
                </div>
                <div class="d-flex justify-space-between">
                  <span class="text-medium-emphasis">Method</span>
                  <span class="font-weight-medium">{{ payment.payment_method }}</span>
                </div>
              </div>
            </VCardText>
          </VCard>
        </VCol>

        <VCol
          cols="12"
          md="8"
        >
          <!-- Relational Data -->
          <VCard
            title="Transaction Mapping"
            class="mb-6"
          >
            <VCardText>
              <VRow>
                <VCol
                  cols="12"
                  sm="6"
                >
                  <div class="d-flex align-center gap-3 mb-4">
                    <VAvatar
                      color="primary"
                      variant="tonal"
                      rounded
                    >
                      <VIcon icon="tabler-building-bank" />
                    </VAvatar>
                    <div>
                      <div class="text-caption text-medium-emphasis">
                        Source Account
                      </div>
                      <RouterLink
                        :to="`/bank-accounts/${payment.account_id}`"
                        class="font-weight-medium text-primary text-decoration-none"
                      >
                        {{ payment.account }}
                      </RouterLink>
                    </div>
                  </div>
                </VCol>

                <VCol
                  cols="12"
                  sm="6"
                >
                  <div
                    v-if="payment.vendor"
                    class="d-flex align-center gap-3 mb-4"
                  >
                    <VAvatar
                      color="secondary"
                      variant="tonal"
                      rounded
                    >
                      <VIcon icon="tabler-building-store" />
                    </VAvatar>
                    <div>
                      <div class="text-caption text-medium-emphasis">
                        Paid To Vendor
                      </div>
                      <!-- Link to vendor when vendor detail is implemented -->
                      <span class="font-weight-medium">{{ payment.vendor }}</span>
                    </div>
                  </div>
                  <div
                    v-else
                    class="text-medium-emphasis font-italic mb-4 mt-2"
                  >
                    No associated vendor.
                  </div>
                </VCol>

                <VCol cols="12">
                  <div
                    v-if="payment.bill_number"
                    class="d-flex align-center gap-3"
                  >
                    <VAvatar
                      color="info"
                      variant="tonal"
                      rounded
                    >
                      <VIcon icon="tabler-receipt" />
                    </VAvatar>
                    <div>
                      <div class="text-caption text-medium-emphasis">
                        Attached to Bill
                      </div>
                      <RouterLink
                        :to="`/bills/${payment.bill_id}`"
                        class="font-weight-medium text-info text-decoration-none"
                      >
                        {{ payment.bill_number }}
                      </RouterLink>
                    </div>
                  </div>
                </VCol>
              </VRow>
            </VCardText>

            <VDivider />

            <VCardText class="bg-var-theme-background p-4">
              <div class="text-caption text-medium-emphasis mb-1">
                Description / Memo
              </div>
              <p class="text-body-1 mb-0">
                {{ payment.description || 'No description provided.' }}
              </p>
            </VCardText>
          </VCard>

          <!-- System Meta -->
          <VCard>
            <VCardText class="d-flex align-center justify-space-between text-caption text-medium-emphasis">
              <span>System Record ID: {{ payment.id }}</span>
              <span>Logged At: {{ new Date(payment.created_at).toLocaleString() }}</span>
            </VCardText>
          </VCard>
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
          Payment record not found.
        </VAlert>
      </VCol>
    </VRow>
  </div>
</template>
