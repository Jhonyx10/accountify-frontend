<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { $api } from '@/utils/api'
import { useModulePermission } from '@/composables/useModulePermission'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'

definePage({
  meta: {
    layout: 'default',
    title: 'Bill Details',
  },
})

const { canManage } = useModulePermission('bill')
const route = useRoute()
const loading = ref(true)

interface LineItem {
  id: number
  description: string
  quantity: number
  price: number
  tax_rate: number
}

interface Bill {
  id: number
  bill_id: string
  order_number: string | null
  vender: { id: number; name: string } | null
  bill_date: string
  due_date: string
  status: number
  subtotal: number
  tax_total: number
  grand_total: number
  notes: string
  category: { id: number; name: string } | null
  items: LineItem[]
  products?: any[]
  payments?: any[]
  created_at: string
}

const bill = ref<Bill | null>(null)
const bankAccounts = ref<any[]>([])

// Dialog States
const isPaymentDialogOpen = ref(false)
const isSubmittingPayment = ref(false)
const paymentFormRef = ref()

const paymentForm = ref({
  date: new Date().toISOString().split('T')[0],
  amount: 0,
  account_id: null,
  reference: '',
  description: '',
  payment_method: 1, // Default e.g. Cash
})

const isConfirmDialogOpen = ref(false)

const confirmDialogOptions = ref({
  title: '',
  message: '',
  confirmText: '',
  cancelText: '',
  onConfirm: () => { },
})

const showConfirm = (options: { title: string; message: string; confirmText?: string; cancelText?: string; onConfirm: () => void }) => {
  confirmDialogOptions.value = {
    title: options.title,
    message: options.message,
    confirmText: options.confirmText || 'Confirm',
    cancelText: options.cancelText || 'Cancel',
    onConfirm: options.onConfirm,
  }
  isConfirmDialogOpen.value = true
}

const fetchBankAccounts = async () => {
  try {
    const res = await $api('/bank-accounts', { params: { per_page: 50 } })

    bankAccounts.value = res.data.map((acc: any) => ({
      title: `${acc.bank_name} - ${acc.holder_name}`,
      value: acc.id,
    }))
  }
  catch (e) { console.error('Error fetching bank accounts', e) }
}

const fetchBillDetails = async () => {
  try {
    loading.value = true

    const billId = route.params.id

    const response = await $api(`/bills/${billId}`)
    const data = response.data

    const items = data.products || []

    // Calculate totals
    const subtotal = items.reduce((sum: number, item: any) => sum + (item.quantity * item.price), 0)
    const tax_total = items.reduce((sum: number, item: any) => sum + ((item.quantity * item.price) * ((item.tax || 0) / 100)), 0)

    bill.value = {
      ...data,
      vender: data.vender || { name: 'Unknown' },
      category: data.category || null,
      items: items.map((i: any) => ({
        id: i.id,
        description: i.description,
        quantity: i.quantity,
        price: i.price,
        tax_rate: i.tax || 0,
      })),
      subtotal,
      tax_total,
      grand_total: data.amount || (subtotal + tax_total),
      payments: data.payments || [],
    }

    // Default payment amount to remaining balance if applicable
    const paidSoFar = bill.value.payments?.reduce((s, p) => s + Number(p.amount), 0) || 0
    const remaining = bill.value.grand_total - paidSoFar

    paymentForm.value.amount = remaining > 0 ? remaining : 0
  }
  catch (error) {
    console.error('Error fetching bill details:', error)
  }
  finally {
    loading.value = false
  }
}

const submitPayment = async () => {
  const { valid } = await paymentFormRef.value?.validate() || { valid: false }

  if (valid && bill.value) {
    try {
      isSubmittingPayment.value = true

      await $api(`/bills/${bill.value.id}/payments`, {
        method: 'POST',
        body: paymentForm.value,
      })

      isPaymentDialogOpen.value = false
      fetchBillDetails() // Remount data and history
    }
    catch (error) {
      console.error('Error submitting payment:', error)
    }
    finally {
      isSubmittingPayment.value = false
    }
  }
}

const deletePayment = async (paymentId: number) => {
  showConfirm({
    title: 'Void Payment',
    message: 'Are you sure you want to void this payment?',
    confirmText: 'Void Payment',
    onConfirm: async () => {
      try {
        await $api(`/bills/${bill.value?.id}/payments/${paymentId}`, {
          method: 'DELETE',
        })
        fetchBillDetails()
      }
      catch (e) {
        console.error('Error deleting payment:', e)
      }
    },
  })
}

onMounted(() => {
  fetchBillDetails()
  fetchBankAccounts()
})

const getStatusColor = (statusValue: number) => {
  const map: Record<number, string> = {
    0: 'secondary', // Draft
    1: 'info', // Open
    2: 'primary', // Partially Paid
    3: 'success', // Paid
    4: 'error', // Overdue
    5: 'warning', // Cancelled
  }

  return map[statusValue] || 'secondary'
}

const getStatusLabel = (statusValue: number) => {
  const map: Record<number, string> = {
    0: 'Draft',
    1: 'Open',
    2: 'Partially Paid',
    3: 'Paid',
    4: 'Overdue',
    5: 'Cancelled',
  }

  return map[statusValue] || 'Draft'
}

const itemHeaders = [
  { title: 'Item / Description', key: 'description' },
  { title: 'Qty', key: 'quantity', align: 'center' },
  { title: 'Price', key: 'price', align: 'end' },
  { title: 'Tax %', key: 'tax_rate', align: 'end' },
  { title: 'Total', key: 'total', align: 'end' },
]

const paymentHeaders = [
  { title: 'Date', key: 'date' },
  { title: 'Account', key: 'account_id' },
  { title: 'Reference', key: 'reference' },
  { title: 'Amount', key: 'amount', align: 'end' },
  { title: 'Actions', key: 'actions', align: 'end', sortable: false },
]
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Bill {{ bill?.bill_id ? `BILL-${String(bill.bill_id).padStart(4, '0')}` : '' }}
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Detailed review of vendor invoice and line items
        </p>
      </div>
      <div class="d-flex gap-4">
        <VBtn
          variant="tonal"
          color="secondary"
          to="/bills"
        >
          Back
        </VBtn>
        <VBtn
          v-if="bill && canManage"
          color="primary"
          prepend-icon="tabler-edit"
          :to="`/bills/${bill.id}/edit`"
        >
          Edit Bill
        </VBtn>
        <VBtn
          v-if="bill && getStatusLabel(bill.status) !== 'Paid'"
          color="success"
          prepend-icon="tabler-cash-banknote"
          @click="isPaymentDialogOpen = true"
        >
          Record Payment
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

    <div v-else-if="bill">
      <VRow>
        <!-- Document Meta / Vendor Info -->
        <VCol
          cols="12"
          md="8"
        >
          <VCard class="mb-6 h-100">
            <VCardText class="pa-6">
              <div class="d-flex justify-space-between align-start mb-6">
                <div>
                  <div class="text-caption text-medium-emphasis mb-1">
                    Billed By / Vendor
                  </div>
                  <RouterLink
                    :to="`/vendors/${bill.vender?.id}`"
                    class="text-h5 font-weight-bold text-decoration-none text-primary"
                  >
                    {{ bill.vender?.name }}
                  </RouterLink>
                </div>
                <VChip
                  :color="getStatusColor(bill.status)"
                  size="small"
                  class="text-uppercase"
                >
                  {{ getStatusLabel(bill.status) }}
                </VChip>
              </div>

              <VRow>
                <VCol
                  cols="6"
                  sm="3"
                >
                  <div class="text-caption text-medium-emphasis">
                    Bill Date
                  </div>
                  <div class="font-weight-medium">
                    {{ bill.bill_date }}
                  </div>
                </VCol>
                <VCol
                  cols="6"
                  sm="3"
                >
                  <div class="text-caption text-medium-emphasis">
                    Due Date
                  </div>
                  <div
                    class="font-weight-bold"
                    :class="{ 'text-error': getStatusLabel(bill.status) === 'Overdue' }"
                  >
                    {{
                      bill.due_date }}
                  </div>
                </VCol>
                <VCol
                  cols="6"
                  sm="3"
                >
                  <div class="text-caption text-medium-emphasis">
                    Internal Ref
                  </div>
                  <div class="font-weight-medium">
                    BILL-{{ String(bill.bill_id).padStart(4, '0') }}
                  </div>
                </VCol>
                <VCol
                  cols="6"
                  sm="4"
                  md="2"
                >
                  <div class="text-caption text-medium-emphasis">
                    Order/P.O. Number
                  </div>
                  <div class="font-weight-medium">
                    {{ bill.order_number || 'N/A' }}
                  </div>
                </VCol>
                <VCol
                  cols="6"
                  sm="4"
                  md="3"
                >
                  <div class="text-caption text-medium-emphasis">
                    Category
                  </div>
                  <div class="font-weight-medium text-capitalize text-primary">
                    {{ bill.category?.name || 'Uncategorized' }}
                  </div>
                </VCol>
              </VRow>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Summary Totals Block -->
        <VCol
          cols="12"
          md="4"
        >
          <VCard class="mb-6 border bg-var-theme-surface h-100">
            <VCardText class="pa-6 text-center d-flex flex-column justify-center h-100">
              <div class="text-caption text-medium-emphasis text-uppercase font-weight-medium mb-1">
                Total
                Amount Due
              </div>
              <h3 class="text-h3 font-weight-bold text-primary mb-4">
                ₱{{ bill.grand_total.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
              </h3>

              <VDivider class="mb-4" />

              <div class="d-flex justify-space-between text-body-2 mb-2">
                <span class="text-medium-emphasis">Subtotal</span>
                <span>₱{{ bill.subtotal.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</span>
              </div>
              <div class="d-flex justify-space-between text-body-2">
                <span class="text-medium-emphasis">Tax</span>
                <span>₱{{ bill.tax_total.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</span>
              </div>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Line Items -->
        <VCol cols="12">
          <VCard
            title="Line Items"
            class="mb-6"
          >
            <VCardText class="pa-0">
              <VDataTable
                :headers="itemHeaders as any"
                :items="bill.items"
                hide-default-footer
                class="elevation-0"
              >
                <template #item.description="{ item }">
                  <span class="font-weight-medium">{{ item.description }}</span>
                </template>
                <template #item.price="{ item }">
                  ₱{{ item.price.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                </template>
                <template #item.tax_rate="{ item }">
                  {{ item.tax_rate }}%
                </template>
                <template #item.total="{ item }">
                  <span class="font-weight-bold">
                    ₱{{ ((item.quantity * item.price) * (1 + item.tax_rate
                      / 100)).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </span>
                </template>
              </VDataTable>
            </VCardText>
          </VCard>

          <VCard
            v-if="bill.payments && bill.payments.length > 0"
            title="Payment History"
            class="mb-6"
          >
            <VCardText class="pa-0">
              <VDataTable
                :headers="paymentHeaders as any"
                :items="bill.payments"
                hide-default-footer
                class="elevation-0"
              >
                <template #item.account_id="{ item }">
                  {{ item.account ? item.account.bank_name : (item.account_id || 'Cash') }}
                </template>
                <template #item.amount="{ item }">
                  <span class="font-weight-bold text-success">₱{{ Number(item.amount).toLocaleString('en-PH', {
                    minimumFractionDigits: 2,
                  }) }}</span>
                </template>
                <template #item.actions="{ item }">
                  <VBtn
                    v-if="canManage"
                    icon="tabler-trash"
                    variant="text"
                    size="small"
                    color="error"
                    @click="deletePayment(item.id)"
                  />
                </template>
              </VDataTable>
            </VCardText>
          </VCard>

          <VCard
            v-if="bill.notes"
            title="Notes / Terms"
          >
            <VCardText class="bg-var-theme-background p-4">
              <p class="text-body-1 mb-0">
                {{ bill.notes }}
              </p>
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
          Bill not found.
        </VAlert>
      </VCol>
    </VRow>

    <!-- Record Payment Dialog -->
    <VDialog
      v-model="isPaymentDialogOpen"
      max-width="500"
    >
      <VCard title="Record Bill Payment">
        <VCardText>
          <VForm
            ref="paymentFormRef"
            @submit.prevent="submitPayment"
          >
            <VRow>
              <VCol
                cols="12"
                md="6"
              >
                <AppDateTimePicker
                  v-model="paymentForm.date"
                  label="Payment Date"
                  :rules="[v => !!v || 'Required']"
                  required
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model.number="paymentForm.amount"
                  label="Amount"
                  type="number"
                  prefix="₱"
                  step="0.01"
                  :rules="[v => v > 0 || 'Amount must be greater than 0']"
                  required
                />
              </VCol>
              <VCol cols="12">
                <VSelect
                  v-model="paymentForm.account_id"
                  :items="bankAccounts"
                  label="Payment Account"
                  :rules="[v => !!v || 'Select a bank/cash account']"
                  required
                />
              </VCol>
              <VCol cols="12">
                <VTextField
                  v-model="paymentForm.reference"
                  label="Reference (Check #, Txn ID)"
                />
              </VCol>
              <VCol cols="12">
                <VTextarea
                  v-model="paymentForm.description"
                  label="Description / Memo"
                  rows="2"
                />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
        <VCardActions>
          <VSpacer />
          <VBtn
            color="secondary"
            variant="tonal"
            :disabled="isSubmittingPayment"
            @click="isPaymentDialogOpen = false"
          >
            Cancel
          </VBtn>
          <VBtn
            color="success"
            :loading="isSubmittingPayment"
            @click="submitPayment"
          >
            Save Payment
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <ConfirmDialog
      v-model:is-dialog-visible="isConfirmDialogOpen"
      :confirm-title="confirmDialogOptions.title"
      :confirm-msg="confirmDialogOptions.message"
      :confirm-text="confirmDialogOptions.confirmText"
      :cancel-text="confirmDialogOptions.cancelText"
      @confirm="confirmDialogOptions.onConfirm"
    />
  </div>
</template>
