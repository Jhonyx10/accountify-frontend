<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { $api } from '@/utils/api'

definePage({
  meta: {
    layout: 'default',
    title: 'Vendor Details',
  },
})

const route = useRoute()
const loading = ref(true)

interface Vendor {
  id: number
  vender_id: string
  name: string
  email: string
  contact: string
  tax_number: string
  billing: {
    name: string
    phone: string
    address: string
    city: string
    state: string
    country: string
    zip: string
  }
  shipping: {
    name: string
    phone: string
    address: string
    city: string
    state: string
    country: string
    zip: string
  }
  created_at: string
}

const vendor = ref<Vendor | null>(null)

const fetchVendorDetails = async () => {
  try {
    loading.value = true

    const vendorId = route.params.id

    const response = await $api(`/venders/${vendorId}`)
    vendor.value = response.data
  }
  catch (error) {
    console.error('Error fetching vendor details:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchVendorDetails()
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Vendor Details
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          View supplier profile and address mapping
        </p>
      </div>
      <div class="d-flex gap-4">
        <VBtn
          v-if="vendor"
          color="warning"
          variant="tonal"
          prepend-icon="tabler-edit"
          :to="`/vendors/${vendor.id}/edit`"
        >
          Edit Profile
        </VBtn>
        <VBtn
          color="secondary"
          variant="tonal"
          prepend-icon="tabler-arrow-left"
          to="/vendors"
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

    <VRow v-else-if="vendor">
      <!-- Top Card Overview -->
      <VCol cols="12">
        <VCard>
          <VCardText class="d-flex align-center gap-6">
            <VAvatar
              size="100"
              color="primary"
              variant="tonal"
            >
              <span class="text-h2 font-weight-bold">{{ vendor.name.charAt(0) }}</span>
            </VAvatar>
            <div>
              <h3 class="text-h4 font-weight-bold">
                {{ vendor.name }}
              </h3>
              <p class="text-body-1 text-medium-emphasis mt-1">
                VEND-{{ String(vendor.vender_id).padStart(4, '0') }}
              </p>
            </div>
          </VCardText>
        </VCard>
      </VCol>

      <!-- Basic Info -->
      <VCol
        cols="12"
        md="4"
      >
        <VCard>
          <VCardText>
            <VList lines="one">
              <VListItem>
                <template #prepend>
                  <VIcon
                    icon="tabler-mail"
                    color="primary"
                    class="me-3"
                  />
                </template>
                <VListItemTitle class="font-weight-medium">
                  Email
                </VListItemTitle>
                <VListItemSubtitle>{{ vendor.email }}</VListItemSubtitle>
              </VListItem>

              <VListItem>
                <template #prepend>
                  <VIcon
                    icon="tabler-phone"
                    color="success"
                    class="me-3"
                  />
                </template>
                <VListItemTitle class="font-weight-medium">
                  Phone Number
                </VListItemTitle>
                <VListItemSubtitle>{{ vendor.contact }}</VListItemSubtitle>
              </VListItem>

              <VListItem>
                <template #prepend>
                  <VIcon
                    icon="tabler-receipt-tax"
                    color="warning"
                    class="me-3"
                  />
                </template>
                <VListItemTitle class="font-weight-medium">
                  Tax Number
                </VListItemTitle>
                <VListItemSubtitle>{{ vendor.tax_number || 'N/A' }}</VListItemSubtitle>
              </VListItem>

              <VListItem>
                <template #prepend>
                  <VIcon
                    icon="tabler-calendar"
                    color="info"
                    class="me-3"
                  />
                </template>
                <VListItemTitle class="font-weight-medium">
                  Joined Date
                </VListItemTitle>
                <VListItemSubtitle>{{ vendor.created_at }}</VListItemSubtitle>
              </VListItem>
            </VList>
          </VCardText>
        </VCard>
      </VCol>

      <!-- Addresses -->
      <VCol
        cols="12"
        md="8"
      >
        <VRow>
          <VCol
            cols="12"
            sm="6"
          >
            <VCard
              title="Billing Address"
              class="h-100"
            >
              <VCardText>
                <div><strong>{{ vendor.billing?.name }}</strong></div>
                <div>{{ vendor.billing?.address }}</div>
                <div>{{ vendor.billing?.city }}, {{ vendor.billing?.state }} {{ vendor.billing?.zip }}</div>
                <div>{{ vendor.billing?.country }}</div>
                <div class="mt-2 text-medium-emphasis">
                  <VIcon
                    icon="tabler-phone"
                    size="16"
                  /> {{ vendor.billing?.phone }}
                </div>
              </VCardText>
            </VCard>
          </VCol>

          <VCol
            cols="12"
            sm="6"
          >
            <VCard
              title="Shipping Address"
              class="h-100"
            >
              <VCardText>
                <div><strong>{{ vendor.shipping?.name }}</strong></div>
                <div>{{ vendor.shipping?.address }}</div>
                <div>{{ vendor.shipping?.city }}, {{ vendor.shipping?.state }} {{ vendor.shipping?.zip }}</div>
                <div>{{ vendor.shipping?.country }}</div>
                <div class="mt-2 text-medium-emphasis">
                  <VIcon
                    icon="tabler-phone"
                    size="16"
                  /> {{ vendor.shipping?.phone }}
                </div>
              </VCardText>
            </VCard>
          </VCol>
        </VRow>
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
          Vendor not found.
        </VAlert>
      </VCol>
    </VRow>
  </div>
</template>
