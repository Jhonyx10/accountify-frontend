<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

definePage({
  meta: {
    title: 'Inventory Valuation Summary',
  },
})

interface ValuationItem {
  sku: string
  productName: string
  quantityOnHand: number
  avgCost: number
  assetValue: number
  retailPrice: number
  retailValue: number
}

const loading = ref(true)
const valuations = ref<ValuationItem[]>([])

const totalAssetValue = computed(() => valuations.value.reduce((sum, item) => sum + item.assetValue, 0))
const totalRetailValue = computed(() => valuations.value.reduce((sum, item) => sum + item.retailValue, 0))

const headers = [
  { title: 'SKU', key: 'sku', sortable: true },
  { title: 'Product Name', key: 'productName', sortable: true },
  { title: 'Qty On Hand', key: 'quantityOnHand', align: 'end' as const },
  { title: 'Avg Cost', key: 'avgCost', align: 'end' as const },
  { title: 'Asset Value', key: 'assetValue', align: 'end' as const },
  { title: 'Retail Price', key: 'retailPrice', align: 'end' as const },
  { title: 'Retail Value', key: 'retailValue', align: 'end' as const },
]

const fetchReport = () => {
  loading.value = true

  // MOCK DATA
  setTimeout(() => {
    valuations.value = [
      { sku: 'FURN-001', productName: 'Office Chair', quantityOnHand: 45, avgCost: 80.00, assetValue: 3600.00, retailPrice: 150.00, retailValue: 6750.00 },
      { sku: 'FURN-002', productName: 'Standing Desk', quantityOnHand: 12, avgCost: 250.00, assetValue: 3000.00, retailPrice: 450.00, retailValue: 5400.00 },
      { sku: 'IT-101', productName: 'Wireless Mouse', quantityOnHand: 120, avgCost: 10.00, assetValue: 1200.00, retailPrice: 25.00, retailValue: 3000.00 },
      { sku: 'SUP-050', productName: 'Notepad', quantityOnHand: 500, avgCost: 0.50, assetValue: 250.00, retailPrice: 2.50, retailValue: 1250.00 },
    ]
    loading.value = false
  }, 600)
}

onMounted(() => {
  fetchReport()
})

const printReport = () => {
  window.print()
}

const formatCurrency = (value: number) => {
  if (value === 0)
    return '-'

  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value)
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Inventory Valuation Summary
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          The total value of your inventory at cost and retail price.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-printer"
        variant="tonal"
        @click="printReport"
      >
        Print
      </VBtn>
    </div>

    <VRow
      v-if="!loading"
      class="mb-6"
    >
      <VCol
        cols="12"
        md="4"
      >
        <VCard class="bg-primary-lighten-1 text-white">
          <VCardText class="pa-6 d-flex justify-space-between align-center">
            <div>
              <div class="text-subtitle-1 mb-1">
                Total Asset Value (Cost)
              </div>
              <div class="text-h4 font-weight-bold">
                {{ formatCurrency(totalAssetValue) }}
              </div>
            </div>
            <VIcon
              icon="tabler-box-seam"
              size="48"
              class="opacity-50"
            />
          </VCardText>
        </VCard>
      </VCol>
      <VCol
        cols="12"
        md="4"
      >
        <VCard class="bg-success text-white">
          <VCardText class="pa-6 d-flex justify-space-between align-center">
            <div>
              <div class="text-subtitle-1 mb-1">
                Total Retail Value
              </div>
              <div class="text-h4 font-weight-bold">
                {{ formatCurrency(totalRetailValue) }}
              </div>
            </div>
            <VIcon
              icon="tabler-tags"
              size="48"
              class="opacity-50"
            />
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <!-- Data Table -->
    <VCard>
      <VDataTable
        :headers="headers"
        :items="valuations"
        :loading="loading"
        hover
      >
        <template #item.avgCost="{ item }">
          {{ formatCurrency(item.avgCost) }}
        </template>
        <template #item.assetValue="{ item }">
          <span class="font-weight-bold text-primary">{{ formatCurrency(item.assetValue) }}</span>
        </template>
        <template #item.retailPrice="{ item }">
          {{ formatCurrency(item.retailPrice) }}
        </template>
        <template #item.retailValue="{ item }">
          <span class="font-weight-bold text-success">{{ formatCurrency(item.retailValue) }}</span>
        </template>
      </VDataTable>
    </VCard>
  </div>
</template>
