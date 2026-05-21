<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useApi } from '@/composables/useApi'
import { useModulePermission } from '@/composables/useModulePermission'

definePage({
  meta: {
    layout: 'default',
    title: 'Product Details',
  },
})

const { canManage } = useModulePermission('product')
const route = useRoute()
const loading = ref(true)

interface Product {
  id: number
  name: string
  sku: string
  type: string
  sale_price: number | string
  purchase_price: number | string | null
  tax_id: number | null
  category: { name: string } | null
  unit: { name: string } | null
  description: string | null
  created_at: string
}

const product = ref<Product | null>(null)

const fetchProductDetails = async () => {
  try {
    loading.value = true

    const productId = route.params.id

    const { data, error } = await useApi(`/products/${productId}`).get().json()

    if (error.value)
      throw new Error('Failed to fetch product details')

    if (data.value && data.value.data)
      product.value = data.value.data
  }
  catch (error) {
    console.error('Error fetching product details:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchProductDetails()
})

const getTypeColor = (type: string) => {
  return type.toLowerCase() === 'product' ? 'primary' : 'info'
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Item Details
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          View product or service information
        </p>
      </div>
      <div class="d-flex gap-4">
        <VBtn
          v-if="product && canManage"
          color="warning"
          variant="tonal"
          prepend-icon="tabler-edit"
          :to="`/products/${product.id}/edit`"
        >
          Edit Item
        </VBtn>
        <VBtn
          color="secondary"
          variant="tonal"
          prepend-icon="tabler-arrow-left"
          to="/products"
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

    <VRow v-else-if="product">
      <!-- High-Level Overview -->
      <VCol cols="12">
        <VCard>
          <VCardText class="d-flex align-center justify-space-between flex-wrap gap-4">
            <div class="d-flex align-center gap-4">
              <VAvatar
                size="64"
                color="primary"
                variant="tonal"
                rounded
              >
                <VIcon
                  :icon="product.type.toLowerCase() === 'product' ? 'tabler-box' : 'tabler-briefcase'"
                  size="32"
                />
              </VAvatar>
              <div>
                <h3 class="text-h5 font-weight-bold mb-1">
                  {{ product.name }}
                </h3>
                <div class="d-flex align-center gap-2">
                  <span class="text-body-2 text-medium-emphasis">SKU: {{ product.sku }}</span>
                  <VChip
                    :color="getTypeColor(product.type)"
                    size="x-small"
                    variant="tonal"
                    class="text-capitalize"
                  >
                    {{ product.type }}
                  </VChip>
                </div>
              </div>
            </div>

            <div class="d-flex gap-6 text-right mt-4 mt-sm-0">
              <div>
                <div class="text-caption text-medium-emphasis mb-1">
                  Sale Price
                </div>
                <div class="text-h6 font-weight-bold text-success">
                  ₱{{ Number(product.sale_price).toFixed(2) }}
                </div>
              </div>
              <div v-if="product.type.toLowerCase() === 'product'">
                <div class="text-caption text-medium-emphasis mb-1">
                  Cost / Purchase Price
                </div>
                <div class="text-h6 font-weight-bold">
                  ₱{{ product.purchase_price ? Number(product.purchase_price).toFixed(2) : '0.00' }}
                </div>
              </div>
            </div>
          </VCardText>
        </VCard>
      </VCol>

      <!-- Detailed Info Base -->
      <VCol
        cols="12"
        md="8"
      >
        <VCard
          title="Classification & Description"
          class="h-100"
        >
          <VCardText>
            <VRow>
              <VCol
                cols="12"
                sm="6"
                md="4"
              >
                <div class="text-caption text-medium-emphasis">
                  Category
                </div>
                <div class="font-weight-medium mt-1">
                  {{ product.category?.name || '-' }}
                </div>
              </VCol>
              <VCol
                cols="12"
                sm="6"
                md="4"
              >
                <div class="text-caption text-medium-emphasis">
                  Unit of Measurement
                </div>
                <div class="font-weight-medium mt-1">
                  {{ product.unit?.name || '-' }}
                </div>
              </VCol>
              <VCol
                cols="12"
                sm="6"
                md="4"
              >
                <div class="text-caption text-medium-emphasis">
                  Tax Status
                </div>
                <div class="font-weight-medium mt-1">
                  {{ product.tax_id ? 'Taxable' : 'No Tax' }}
                </div>
              </VCol>
              <VCol
                cols="12"
                class="mt-4"
              >
                <div class="text-caption text-medium-emphasis mb-2">
                  Description
                </div>
                <p class="text-body-1">
                  {{ product.description || 'No description provided.' }}
                </p>
              </VCol>
            </VRow>
          </VCardText>
        </VCard>
      </VCol>

      <!-- Meta & Insights -->
      <VCol
        cols="12"
        md="4"
      >
        <VCard
          title="Insights"
          class="h-100"
        >
          <VCardText>
            <VList lines="two">
              <VListItem v-if="product.type.toLowerCase() === 'product'">
                <template #prepend>
                  <VIcon
                    icon="tabler-chart-pie"
                    color="info"
                    class="me-3"
                  />
                </template>
                <VListItemTitle class="font-weight-medium">
                  Profit Margin
                </VListItemTitle>
                <VListItemSubtitle>
                  {{
                    product.purchase_price && Number(product.purchase_price) > 0
                      ? `${(((Number(product.sale_price) - Number(product.purchase_price)) / Number(product.sale_price))
                        * 100).toFixed(1)}%`
                      : '100%'
                  }}
                </VListItemSubtitle>
              </VListItem>

              <VListItem>
                <template #prepend>
                  <VIcon
                    icon="tabler-calendar-plus"
                    color="secondary"
                    class="me-3"
                  />
                </template>
                <VListItemTitle class="font-weight-medium">
                  Created Date
                </VListItemTitle>
                <VListItemSubtitle>{{ product.created_at }}</VListItemSubtitle>
              </VListItem>
            </VList>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <!-- Error State -->
    <VRow v-else>
      <VCol cols="12">
        <VAlert
          color="error"
          variant="tonal"
          icon="tabler-alert-circle"
        >
          Item not found.
        </VAlert>
      </VCol>
    </VRow>
  </div>
</template>
