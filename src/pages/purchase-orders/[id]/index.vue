<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'

definePage({
  meta: {
    title: 'View Purchase Order',
    layout: 'default',
  },
})

const route = useRoute()
const router = useRouter()
const poId = route.params.id

const loading = ref(true)
const actionLoading = ref(false)
const snackbar = ref({ show: false, message: '', color: 'success' })

interface PoItem {
  id: number
  product_id: number
  description: string
  quantity: number
  price: number
  tax: number | null
  discount: number
}

interface PurchaseOrder {
  id: number
  po_number: string
  vendor: string
  vender?: { id: number; name: string; email?: string }
  po_date: string
  delivery_date: string
  status: string
  amount: number
  items: PoItem[]
}

const purchaseOrder = ref<PurchaseOrder | null>(null)

const subTotal = computed(() =>
  (purchaseOrder.value?.items ?? []).reduce((acc, i) => acc + i.quantity * i.price, 0),
)

const totalTax = computed(() =>
  (purchaseOrder.value?.items ?? []).reduce((acc, i) => acc + i.quantity * i.price * ((i.tax ?? 0) / 100), 0),
)

const grandTotal = computed(() => subTotal.value + totalTax.value)

const fetchPO = async () => {
  try {
    loading.value = true
    const response = await $api(`/purchase-orders/${poId}`)
    purchaseOrder.value = response.data ?? response
  }
  catch (error) {
    console.error('Error fetching PO:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchPO()
})

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    Billed: 'success',
    Sent: 'info',
    Draft: 'secondary',
    Canceled: 'error',
  }
  return map[status] || 'secondary'
}

const printPO = () => window.print()

const showSnack = (message: string, color = 'success') => {
  snackbar.value = { show: true, message, color }
}

const cancelOrder = async () => {
  if (!confirm('Are you sure you want to cancel this purchase order?'))
    return
  try {
    actionLoading.value = true
    await $api(`/purchase-orders/${poId}`, {
      method: 'PUT',
      body: { status: 3 }, // 3 = Canceled
    })
    await fetchPO()
    showSnack('Purchase order cancelled.')
  }
  catch (error) {
    console.error(error)
    showSnack('Failed to cancel order.', 'error')
  }
  finally {
    actionLoading.value = false
  }
}

const convertToBill = async () => {
  if (!confirm('Convert this PO to a Bill? This will create a new bill from the PO items.'))
    return
  try {
    actionLoading.value = true
    const response = await $api(`/purchase-orders/${poId}/convert-to-bill`, { method: 'POST' })
    const billId = response.data?.id ?? response.id
    showSnack('Purchase Order converted to Bill!')
    if (billId)
      router.push(`/bills/${billId}`)
    else
      router.push('/bills')
  }
  catch (error) {
    console.error(error)
    showSnack('Failed to convert to bill.', 'error')
  }
  finally {
    actionLoading.value = false
  }
}
</script>

<template>
  <div>
    <div
      v-if="loading"
      class="d-flex justify-center align-center"
      style="min-height: 400px;"
    >
      <VProgressCircular
        indeterminate
        color="primary"
      />
    </div>

    <div v-else-if="purchaseOrder">
      <!-- Header Actions -->
      <div class="d-flex align-center justify-space-between mb-6">
        <div class="d-flex align-center gap-4">
          <VBtn
            icon="tabler-arrow-left"
            variant="text"
            to="/purchase-orders"
          />
          <div>
            <h2 class="text-h4 font-weight-bold mb-1 d-flex align-center gap-4">
              {{ purchaseOrder.po_number }}
              <VChip
                :color="getStatusColor(purchaseOrder.status)"
                size="small"
                class="text-uppercase"
              >
                {{ purchaseOrder.status }}
              </VChip>
            </h2>
            <p class="text-body-2 text-medium-emphasis">
              Purchase Order Details
            </p>
          </div>
        </div>
        <div class="d-flex gap-4">
          <VBtn
            variant="tonal"
            color="secondary"
            prepend-icon="tabler-printer"
            @click="printPO"
          >
            Print
          </VBtn>
          <VBtn
            color="primary"
            prepend-icon="tabler-edit"
            :to="`/purchase-orders/${poId}/edit`"
          >
            Edit Order
          </VBtn>
        </div>
      </div>

      <VRow>
        <VCol
          cols="12"
          md="8"
        >
          <!-- PO Document Preview -->
          <VCard class="pa-8">
            <!-- PO Header Info -->
            <VRow class="mb-8">
              <VCol
                cols="12"
                sm="6"
              >
                <h3 class="text-h6 font-weight-bold mb-4">
                  Vendor Info
                </h3>
                <div class="text-body-1 font-weight-medium text-high-emphasis mb-1">
                  {{ purchaseOrder.vender?.name ?? purchaseOrder.vendor }}
                </div>
                <div
                  v-if="purchaseOrder.vender?.email"
                  class="text-body-2 text-medium-emphasis mb-1"
                >
                  {{ purchaseOrder.vender.email }}
                </div>
              </VCol>

              <VCol
                cols="12"
                sm="6"
                class="text-sm-right"
              >
                <h3 class="text-h6 font-weight-bold mb-4">
                  Order Details
                </h3>
                <div class="d-flex justify-sm-end gap-2 mb-1">
                  <span class="text-medium-emphasis">PO Number:</span>
                  <span class="font-weight-medium">{{ purchaseOrder.po_number }}</span>
                </div>
                <div class="d-flex justify-sm-end gap-2 mb-1">
                  <span class="text-medium-emphasis">Order Date:</span>
                  <span class="font-weight-medium">{{ purchaseOrder.po_date }}</span>
                </div>
                <div
                  v-if="purchaseOrder.delivery_date"
                  class="d-flex justify-sm-end gap-2 mb-1"
                >
                  <span class="text-medium-emphasis">Delivery Date:</span>
                  <span class="font-weight-medium">{{ purchaseOrder.delivery_date }}</span>
                </div>
              </VCol>
            </VRow>

            <!-- Items Table -->
            <VTable class="mb-8 text-no-wrap">
              <thead>
                <tr>
                  <th class="text-uppercase text-caption font-weight-bold">
                    Description
                  </th>
                  <th class="text-uppercase text-caption font-weight-bold text-center">
                    Qty
                  </th>
                  <th class="text-uppercase text-caption font-weight-bold text-end">
                    Price
                  </th>
                  <th class="text-uppercase text-caption font-weight-bold text-end">
                    Tax%
                  </th>
                  <th class="text-uppercase text-caption font-weight-bold text-end">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="item in purchaseOrder.items"
                  :key="item.id"
                >
                  <td>{{ item.description || '—' }}</td>
                  <td class="text-center">
                    {{ item.quantity }}
                  </td>
                  <td class="text-end">
                    ₱{{ (item.price || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </td>
                  <td class="text-end">
                    {{ item.tax ?? 0 }}%
                  </td>
                  <td class="text-end font-weight-medium">
                    ₱{{ ((item.quantity * item.price) * (1 + (item.tax ?? 0) / 100)).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  </td>
                </tr>
              </tbody>
            </VTable>

            <!-- Totals -->
            <VRow>
              <VCol
                cols="12"
                sm="6"
              />
              <VCol
                cols="12"
                sm="6"
              >
                <VTable class="text-no-wrap">
                  <tbody>
                    <tr>
                      <td class="text-end text-medium-emphasis">
                        Subtotal
                      </td>
                      <td class="text-end font-weight-medium">
                        ₱{{ subTotal.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                      </td>
                    </tr>
                    <tr>
                      <td class="text-end text-medium-emphasis">
                        Tax
                      </td>
                      <td class="text-end font-weight-medium">
                        ₱{{ totalTax.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                      </td>
                    </tr>
                    <tr class="bg-var-theme-background">
                      <td class="text-end font-weight-bold">
                        Total
                      </td>
                      <td class="text-end font-weight-bold text-primary">
                        ₱{{ grandTotal.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                      </td>
                    </tr>
                  </tbody>
                </VTable>
              </VCol>
            </VRow>
          </VCard>
        </VCol>

        <!-- Sidebar Actions -->
        <VCol
          cols="12"
          md="4"
        >
          <VCard
            title="Order Actions"
            class="mb-6"
          >
            <VCardText class="d-flex flex-column gap-4">
              <VBtn
                color="success"
                block
                variant="tonal"
                prepend-icon="tabler-file-invoice"
                :loading="actionLoading"
                :disabled="purchaseOrder.status === 'Canceled' || purchaseOrder.status === 'Billed'"
                @click="convertToBill"
              >
                Convert to Bill
              </VBtn>
              <VBtn
                color="error"
                block
                variant="text"
                :loading="actionLoading"
                :disabled="purchaseOrder.status === 'Canceled'"
                @click="cancelOrder"
              >
                Cancel Order
              </VBtn>
            </VCardText>
          </VCard>

          <!-- Status History (future) -->
          <VCard title="Fulfillment Status">
            <VCardText>
              <VTimeline
                side="end"
                density="compact"
              >
                <VTimelineItem
                  dot-color="primary"
                  size="small"
                >
                  <div class="text-body-2 font-weight-medium">
                    Order Created
                  </div>
                  <div class="text-caption text-medium-emphasis">
                    {{ purchaseOrder.po_date }}
                  </div>
                </VTimelineItem>
                <VTimelineItem
                  :dot-color="purchaseOrder.status === 'Draft' ? 'secondary' : 'info'"
                  size="small"
                >
                  <div class="text-body-2 font-weight-medium">
                    Sent to Vendor
                  </div>
                  <div class="text-caption text-medium-emphasis">
                    {{ purchaseOrder.status !== 'Draft' ? purchaseOrder.po_date : 'Pending' }}
                  </div>
                </VTimelineItem>
                <VTimelineItem
                  :dot-color="purchaseOrder.status === 'Billed' ? 'success' : 'secondary'"
                  size="small"
                >
                  <div class="text-body-2 font-weight-medium">
                    Converted to Bill
                  </div>
                  <div class="text-caption text-medium-emphasis">
                    {{ purchaseOrder.status === 'Billed' ? 'Completed' : 'Pending' }}
                  </div>
                </VTimelineItem>
              </VTimeline>
            </VCardText>
          </VCard>
        </VCol>
      </VRow>
    </div>

    <!-- Snackbar notifications -->
    <VSnackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      location="bottom right"
      :timeout="3000"
    >
      {{ snackbar.message }}
    </VSnackbar>
  </div>
</template>

<style scoped>
@media print {
    nav,
    header,
    .v-btn,
    .v-card:not(.pa-8) {
        display: none !important;
    }
}
</style>
