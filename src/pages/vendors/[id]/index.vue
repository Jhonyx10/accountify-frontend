<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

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
  billing_name: string
  billing_phone: string
  billing_address: string
  billing_city: string
  billing_state: string
  billing_country: string
  billing_zip: string
  shipping_name: string
  shipping_phone: string
  shipping_address: string
  shipping_city: string
  shipping_state: string
  shipping_country: string
  shipping_zip: string
  created_at: string
}

const vendor = ref<Vendor | null>(null)

const fetchVendorDetails = async () => {
  try {
    loading.value = true

    const vendorId = route.params.id

    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 500))

    // Mock data
    vendor.value = {
      id: Number(vendorId),
      vender_id: '#VEND00001',
      name: 'ABC Supplies',
      email: 'contact@abcsupplies.com',
      contact: '+1 555-0100',
      tax_number: 'TAX-00123',
      billing_name: 'ABC Supplies HQ',
      billing_phone: '+1 555-0100',
      billing_address: '100 Warehouse Way',
      billing_city: 'New York',
      billing_state: 'NY',
      billing_country: 'USA',
      billing_zip: '10001',
      shipping_name: 'ABC Supplies Depot',
      shipping_phone: '+1 555-0100',
      shipping_address: '200 Supply Chain Rd',
      shipping_city: 'Newark',
      shipping_state: 'NJ',
      shipping_country: 'USA',
      shipping_zip: '07101',
      created_at: '2024-01-10',
    }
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
                {{ vendor.vender_id }}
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
                <div><strong>{{ vendor.billing_name }}</strong></div>
                <div>{{ vendor.billing_address }}</div>
                <div>{{ vendor.billing_city }}, {{ vendor.billing_state }} {{ vendor.billing_zip }}</div>
                <div>{{ vendor.billing_country }}</div>
                <div class="mt-2 text-medium-emphasis">
                  <VIcon
                    icon="tabler-phone"
                    size="16"
                  /> {{ vendor.billing_phone }}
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
                <div><strong>{{ vendor.shipping_name }}</strong></div>
                <div>{{ vendor.shipping_address }}</div>
                <div>{{ vendor.shipping_city }}, {{ vendor.shipping_state }} {{ vendor.shipping_zip }}</div>
                <div>{{ vendor.shipping_country }}</div>
                <div class="mt-2 text-medium-emphasis">
                  <VIcon
                    icon="tabler-phone"
                    size="16"
                  /> {{ vendor.shipping_phone }}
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
