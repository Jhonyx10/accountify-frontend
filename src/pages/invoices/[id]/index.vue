<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useApi } from '@/composables/useApi'
import { API_BASE_URL } from '@/utils/constants'

const route = useRoute()

definePage({
  meta: {
    layout: 'default',
    title: 'Invoice Details',
  },
})

interface InvoiceItem {
  id: number
  description: string
  quantity: number
  price: number
  tax: string
}

interface Invoice {
  id: number
  invoice_id: string | number
  customer_id: number
  issue_date: string
  due_date: string
  status: number
  notes?: string
  subtotal: number
  total_tax: number
  grand_total: number
  total_paid: number
  total_credits: number
  balance_due: number
  products: InvoiceItem[]
  payments: any[]
  credit_notes: any[]
  customer: {
    id: number
    name: string
    email: string
  }
}

interface BankAccount {
  id: number
  bank_name: string
  account_number: string
  holder_name: string
}

const invoice = ref<Invoice | null>(null)
const loading = ref(true)
const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref('success')

const paymentDialog = ref(false)
const savingPayment = ref(false)
const bankAccounts = ref<BankAccount[]>([])

const paymentForm = ref({
  date: new Date().toISOString().substr(0, 10),
  amount: 0,
  account_id: null as number | null,
  reference: '',
  description: '',
})

import { $api } from '@/utils/api'

const fetchInvoice = async (id: string) => {
    loading.value = true
    try {
        const response = await $api(`/invoices/${id}`)
        const data = response.data

        invoice.value = {
            id: data.id,
            invoice_id: data.invoice_id,
            customer_name: data.customer?.name || 'N/A',
            issue_date: data.issue_date,
            due_date: data.due_date,
            status: data.status,
            notes: data.notes || '',
            items: (data.items || []).map((item: any) => ({
                id: item.id,
                description: item.product?.name || item.name || 'N/A',
                quantity: item.quantity,
                price: item.price,
                total: item.price * item.quantity,
            })),
            subtotal: data.subtotal || 0,
            tax_total: data.tax_total || 0,
            grand_total: data.total_amount || 0,
        }
    }
    catch (error) {
        console.error('Error fetching invoice:', error)
    }
    finally {
        loading.value = false
    }
}

const downloadPDF = async () => {
  if (!invoice.value) return
  
  try {
    const token = localStorage.getItem('accessToken') || ''
    
    // Create an invisible anchor to download
    const anchor = document.createElement('a')
    anchor.href = `${API_BASE_URL}/pdf/invoice/${invoice.value.id}?token=${token}`
    anchor.target = '_blank'
    anchor.download = `Invoice-${invoice.value.invoice_id}.pdf`
    anchor.click()
  } catch (error) {
    showSnackbar('Failed to download PDF', 'error')
  }
}

const sendEmail = async () => {
  if (!invoice.value) return
  
  try {
    const { error } = await useApi(`/invoices/${invoice.value.id}/send`, {
      method: 'POST'
    }).json()

    if (error.value) {
      showSnackbar('Failed to send invoice', 'error')
      return
    }

    showSnackbar('Invoice sent successfully to the customer!', 'success')
    showSnackbar('Invoice sent successfully to the customer!', 'success')
    fetchInvoice(route.params.id as string) // Refresh to see updated status
  } catch (err) {
    showSnackbar('Failed to send invoice', 'error')
  }
}

const fetchBankAccounts = async () => {
  try {
    const { data, error } = await useApi('/bank-accounts?per_page=100').json()
    if (!error.value && data.value) {
      bankAccounts.value = data.value.data || []
    }
  } catch (err) {
    console.error('Error fetching bank accounts:', err)
  }
}

const openPaymentDialog = () => {
  if (invoice.value) {
    paymentForm.value.amount = invoice.value.balance_due
  }
  paymentDialog.value = true
}

const recordPayment = async () => {
  if (!paymentForm.value.account_id || !paymentForm.value.amount || !paymentForm.value.date) {
    showSnackbar('Please fill in all required fields', 'error')
    return
  }

  savingPayment.value = true
  try {
    const { error } = await useApi(`/invoices/${invoice.value?.id}/payments`, {
      method: 'POST',
      json: paymentForm.value
    }).json()

    if (error.value) {
      showSnackbar('Failed to record payment', 'error')
      return
    }

    showSnackbar('Payment recorded successfully', 'success')
    paymentDialog.value = false
    fetchInvoice(route.params.id as string) // Refresh
  } catch (err) {
    showSnackbar('Failed to record payment', 'error')
  } finally {
    savingPayment.value = false
  }
}

onMounted(() => {
  if (route.params.id) {
    fetchInvoice(route.params.id as string)
    fetchBankAccounts()
  }
})

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(value || 0)
}

const getStatusLabel = (status: number) => {
  const map: Record<number, string> = {
    0: 'Draft',
    1: 'Sent',
    2: 'Paid',
    3: 'Partially Paid',
  }
  return map[status] || 'Unknown'
}

const getStatusColor = (status: number) => {
  const colors: Record<number, string> = {
    0: 'secondary',
    1: 'info',
    2: 'success',
    3: 'warning',
  }
  return colors[status] || 'secondary'
}

const showSnackbar = (text: string, color: string = 'success') => {
  snackbarText.value = text
  snackbarColor.value = color
  snackbar.value = true
}
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Invoice Details
        </h2>
        <div class="d-flex align-center gap-2">
          <p class="text-body-2 text-medium-emphasis mb-0">
            View details for Invoice #INV{{ invoice ? String(invoice.invoice_id).padStart(5, '0') : '' }}
          </p>
          <VChip
            v-if="invoice"
            :color="getStatusColor(invoice.status)"
            size="small"
            class="ml-2"
          >
            {{ getStatusLabel(invoice.status).toUpperCase() }}
          </VChip>
        </div>
      </div>
      <div class="d-flex gap-4">
        <VBtn
          variant="tonal"
          color="secondary"
          to="/invoices"
        >
          Back
        </VBtn>
        <VBtn
          color="success"
          prepend-icon="tabler-mail"
          @click="sendEmail"
        >
          Send via Email
        </VBtn>
        <VBtn
          v-if="invoice && invoice.status !== 2"
          color="warning"
          prepend-icon="tabler-currency-dollar"
          @click="openPaymentDialog"
        >
          Record Payment
        </VBtn>
        <VBtn
          color="primary"
          prepend-icon="tabler-download"
          @click="downloadPDF"
        >
          Download PDF
        </VBtn>
      </div>
    </div>

    <VCard
      v-if="loading"
      class="mb-6 pa-6 text-center"
    >
      <VProgressCircular
        indeterminate
        color="primary"
      />
    </VCard>

    <VRow v-else-if="invoice">
      <VCol
        cols="12"
        md="8"
      >
        <VCard class="mb-6">
          <VCardText>
            <VRow>
              <VCol
                cols="12"
                sm="6"
                class="mb-4"
              >
                <h6 class="text-h6 mb-2 text-primary">
                  Billed To:
                </h6>
                <div class="text-body-1 font-weight-bold">
                  {{ invoice.customer?.name || 'Unknown' }}
                </div>
                <div class="text-body-2 text-medium-emphasis">
                  {{ invoice.customer?.email }}
                </div>
              </VCol>

              <VCol
                cols="12"
                sm="6"
                class="mb-4"
              >
                <div class="d-flex justify-sm-end text-sm-right">
                  <div>
                    <div class="mb-1">
                      <span class="font-weight-bold me-2">Invoice No:</span>
                      <span>#INV{{ String(invoice.invoice_id).padStart(5, '0') }}</span>
                    </div>
                    <div class="mb-1">
                      <span class="font-weight-bold me-2">Issue Date:</span>
                      <span>{{ new Date(invoice.issue_date).toLocaleDateString() }}</span>
                    </div>
                    <div>
                      <span class="font-weight-bold me-2">Due Date:</span>
                      <span>{{ new Date(invoice.due_date).toLocaleDateString() }}</span>
                    </div>
                  </div>
                </div>
              </VCol>
            </VRow>

            <VTable class="text-no-wrap mt-6">
              <thead>
                <tr>
                  <th class="text-uppercase font-weight-bold bg-var-theme-background">
                    Item Description
                  </th>
                  <th class="text-uppercase font-weight-bold text-center bg-var-theme-background">
                    Qty
                  </th>
                  <th class="text-uppercase font-weight-bold text-right bg-var-theme-background">
                    Price
                  </th>
                  <th class="text-uppercase font-weight-bold text-right bg-var-theme-background">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="item in invoice.products"
                  :key="item.id"
                >
                  <td class="py-3">
                    <div class="font-weight-medium">
                      {{ item.description || 'Unknown Product' }}
                    </div>
                    <div
                      v-if="item.tax && item.tax !== '0'"
                      class="text-caption text-medium-emphasis"
                    >
                      Tax: {{ item.tax }}%
                    </div>
                  </td>
                  <td class="text-center">
                    {{ item.quantity }}
                  </td>
                  <td class="text-right">
                    {{ formatCurrency(item.price) }}
                  </td>
                  <td class="text-right font-weight-bold">
                    {{ formatCurrency(item.quantity * item.price * (1 + (parseFloat(item.tax || '0') / 100))) }}
                  </td>
                </tr>
              </tbody>
            </VTable>
          </VCardText>
        </VCard>

        <VCard v-if="invoice.notes">
          <VCardText>
            <h6 class="text-h6 mb-2">
              Additional Notes
            </h6>
            <p class="mb-0 text-body-1 text-medium-emphasis">
              {{ invoice.notes }}
            </p>
          </VCardText>
        </VCard>
      </VCol>

      <VCol
        cols="12"
        md="4"
      >
        <VCard class="mb-6 border border-primary">
          <VCardText>
            <h3 class="text-h5 mb-4 font-weight-bold text-primary">
              Payment Summary
            </h3>
            <div class="d-flex justify-space-between mb-4">
              <span class="text-medium-emphasis">Subtotal</span>
              <span class="font-weight-medium">{{ formatCurrency(invoice.subtotal) }}</span>
            </div>
            <div class="d-flex justify-space-between mb-4">
              <span class="text-medium-emphasis">Estimated Tax</span>
              <span class="font-weight-medium">{{ formatCurrency(invoice.total_tax) }}</span>
            </div>
            <div class="d-flex justify-space-between mb-4 text-h6 text-primary">
              <span class="font-weight-bold">Grand Total</span>
              <span class="font-weight-bold">{{ formatCurrency(invoice.grand_total) }}</span>
            </div>
            <VDivider class="mb-4" />
            <div class="d-flex justify-space-between mb-4">
              <span class="text-medium-emphasis">Total Paid</span>
              <span class="font-weight-medium text-success">{{ formatCurrency(invoice.total_paid) }}</span>
            </div>
            <div v-if="invoice.total_credits > 0" class="d-flex justify-space-between mb-4">
              <span class="text-medium-emphasis">Credits Applied</span>
              <span class="font-weight-medium text-info">{{ formatCurrency(invoice.total_credits) }}</span>
            </div>
            <div class="d-flex justify-space-between align-center mb-2">
              <span class="text-h6 font-weight-bold">Balance Due</span>
              <span class="text-h5 font-weight-bold" :class="invoice.balance_due > 0 ? 'text-error' : 'text-success'">
                {{ formatCurrency(invoice.balance_due) }}
              </span>
            </div>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <VCard v-if="invoice && invoice.payments && invoice.payments.length > 0" class="mt-6">
      <VCardTitle class="pa-6">
        Payment History
      </VCardTitle>
      <VTable>
        <thead>
          <tr>
            <th class="font-weight-bold">Date</th>
            <th class="font-weight-bold">Amount</th>
            <th class="font-weight-bold">Account</th>
            <th class="font-weight-bold">Reference</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="payment in invoice.payments" :key="payment.id">
            <td>{{ new Date(payment.date).toLocaleDateString() }}</td>
            <td class="font-weight-bold text-success">{{ formatCurrency(payment.amount) }}</td>
            <td>{{ payment.account?.bank_name || 'N/A' }}</td>
            <td>{{ payment.reference || '-' }}</td>
          </tr>
        </tbody>
      </VTable>
    </VCard>

    <VCard v-if="invoice && invoice.credit_notes && invoice.credit_notes.length > 0" class="mt-6">
      <VCardTitle class="pa-6 text-info">
        Credits Applied
      </VCardTitle>
      <VTable>
        <thead>
          <tr>
            <th class="font-weight-bold">Date</th>
            <th class="font-weight-bold">Amount</th>
            <th class="font-weight-bold">Reference</th>
            <th class="font-weight-bold">Description</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="credit in invoice.credit_notes" :key="credit.id">
            <td>{{ new Date(credit.date).toLocaleDateString() }}</td>
            <td class="font-weight-bold text-info">{{ formatCurrency(credit.amount) }}</td>
            <td>{{ credit.reference || 'N/A' }}</td>
            <td>{{ credit.description || '-' }}</td>
          </tr>
        </tbody>
      </VTable>
    </VCard>

    <VCard
      v-else-if="!loading && !invoice"
      class="pa-6 text-center"
    >
      <VCardText>
        <div class="text-h6 text-error">
          Invoice not found
        </div>
        <VBtn
          class="mt-4"
          to="/invoices"
        >
          Return to Invoices
        </VBtn>
      </VCardText>
    </VCard>

    <!-- Record Payment Dialog -->
    <VDialog
      v-model="paymentDialog"
      max-width="500"
    >
      <VCard>
        <VCardTitle class="text-h5 pa-6 d-flex justify-space-between align-center">
          Record Payment
          <VBtn
            icon="tabler-x"
            variant="text"
            size="small"
            @click="paymentDialog = false"
          />
        </VCardTitle>
        <VCardText class="pa-6 pt-0">
          <VRow>
            <VCol cols="12" sm="6">
              <VTextField
                v-model="paymentForm.date"
                type="date"
                label="Payment Date *"
              />
            </VCol>
            <VCol cols="12" sm="6">
              <VTextField
                v-model.number="paymentForm.amount"
                type="number"
                label="Amount *"
                prefix="₱"
              />
            </VCol>
            <VCol cols="12">
              <VSelect
                v-model="paymentForm.account_id"
                :items="bankAccounts"
                item-title="bank_name"
                item-value="id"
                label="Deposit To *(Bank Account)"
                placeholder="Select Bank Account"
              />
            </VCol>
            <VCol cols="12">
              <VTextField
                v-model="paymentForm.reference"
                label="Reference (e.g. Check #, Transaction ID)"
              />
            </VCol>
            <VCol cols="12">
              <VTextarea
                v-model="paymentForm.description"
                label="Notes / Description"
                rows="2"
              />
            </VCol>
          </VRow>
        </VCardText>
        <VCardActions class="pa-6 pt-0">
          <VSpacer />
          <VBtn
            variant="tonal"
            color="secondary"
            @click="paymentDialog = false"
          >
            Cancel
          </VBtn>
          <VBtn
            color="primary"
            :loading="savingPayment"
            @click="recordPayment"
          >
            Save Payment
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <VSnackbar
      v-model="snackbar"
      :color="snackbarColor"
      :timeout="3000"
    >
      {{ snackbarText }}
    </VSnackbar>
  </div>
</template>
