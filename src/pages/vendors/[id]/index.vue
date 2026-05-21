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

const { canManage } = useModulePermission()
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

// Format date securely to current time zone
const formatDate = (dateString: string) => {
  if (!dateString)
    return ''
  const parsedStr = dateString.includes('T') ? dateString : `${dateString.replace(' ', 'T')}Z`
  const date = new Date(parsedStr)

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}`
}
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
          variant="tonal"
          color="secondary"
          to="/vendors"
        >
          Back
        </VBtn>
        <VBtn
          v-if="vendor && canManage"
          color="primary"
          prepend-icon="tabler-edit"
          :to="`/vendors/${vendor.id}/edit`"
        >
          Edit Vendor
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
      <VCol
        cols="12"
        md="4"
      >
        <VCard class="h-100">
          <VCardText class="d-flex flex-column align-center text-center">
            <VAvatar
              size="100"
              color="primary"
              variant="tonal"
              class="mb-4"
            >
              <span class="text-h3">{{ vendor.name.charAt(0) }}</span>
            </VAvatar>
            <h6 class="text-h6 font-weight-bold">
              {{ vendor.name }}
            </h6>
            <VChip
              color="secondary"
              variant="tonal"
              size="small"
              class="mt-2 text-uppercase"
            >
              VEND-{{ String(vendor.vender_id).padStart(4, '0') }}
            </VChip>
          </VCardText>
          <VDivider />
          <VCardText>
            <div class="mb-4">
              <div class="text-caption text-medium-emphasis mb-1">
                Email
              </div>
              <div class="text-body-1">
                {{ vendor.email || 'N/A' }}
              </div>
            </div>
            <div class="mb-4">
              <div class="text-caption text-medium-emphasis mb-1">
                Phone Number
              </div>
              <div class="text-body-1">
                {{ vendor.contact || 'N/A' }}
              </div>
            </div>
            <div class="mb-4">
              <div class="text-caption text-medium-emphasis mb-1">
                Tax Number
              </div>
              <div class="text-body-1">
                {{ vendor.tax_number || 'N/A' }}
              </div>
            </div>
            <div>
              <div class="text-caption text-medium-emphasis mb-1">
                Joined Date
              </div>
              <div class="text-body-1">
                {{ formatDate(vendor.created_at) || 'N/A' }}
              </div>
            </div>
          </VCardText>
        </VCard>
      </VCol>

      <!-- Addresses -->
      <VCol
        cols="12"
        md="8"
      >
        <VCard
          title="Address Information"
          class="mb-6"
        >
          <VCardText>
            <VRow>
              <VCol
                cols="12"
                sm="6"
              >
                <div class="text-caption text-medium-emphasis mb-2">
                  Billing Address
                </div>
                <div class="text-body-1">
                  <template v-if="vendor.billing?.address || vendor.billing?.name">
                    <div><strong>{{ vendor.billing?.name }}</strong></div>
                    <div>{{ vendor.billing?.address }}</div>
                    <div v-if="vendor.billing?.city || vendor.billing?.state || vendor.billing?.zip">
                      {{ vendor.billing?.city }}<span v-if="vendor.billing?.city && vendor.billing?.state">, </span>{{ vendor.billing?.state }} {{ vendor.billing?.zip }}
                    </div>
                    <div>{{ vendor.billing?.country }}</div>
                    <div
                      v-if="vendor.billing?.phone"
                      class="mt-2 text-medium-emphasis"
                    >
                      <VIcon
                        icon="tabler-phone"
                        size="16"
                        class="me-1"
                      />{{ vendor.billing?.phone }}
                    </div>
                  </template>
                  <template v-else>
                    <span class="text-medium-emphasis">No billing address provided</span>
                  </template>
                </div>
              </VCol>

              <VCol
                cols="12"
                sm="6"
              >
                <div class="text-caption text-medium-emphasis mb-2">
                  Shipping Address
                </div>
                <div class="text-body-1">
                  <template v-if="vendor.shipping?.address || vendor.shipping?.name">
                    <div><strong>{{ vendor.shipping?.name }}</strong></div>
                    <div>{{ vendor.shipping?.address }}</div>
                    <div v-if="vendor.shipping?.city || vendor.shipping?.state || vendor.shipping?.zip">
                      {{ vendor.shipping?.city }}<span v-if="vendor.shipping?.city && vendor.shipping?.state">, </span>{{ vendor.shipping?.state }} {{ vendor.shipping?.zip }}
                    </div>
                    <div>{{ vendor.shipping?.country }}</div>
                    <div
                      v-if="vendor.shipping?.phone"
                      class="mt-2 text-medium-emphasis"
                    >
                      <VIcon
                        icon="tabler-phone"
                        size="16"
                        class="me-1"
                      />{{ vendor.shipping?.phone }}
                    </div>
                  </template>
                  <template v-else>
                    <span class="text-medium-emphasis">Same as billing address</span>
                  </template>
                </div>
              </VCol>
            </VRow>
          </VCardText>
        </VCard>

        <VCard title="Recent Transactions">
          <VCardText class="text-center pa-6 text-medium-emphasis">
            No recent transactions found for this vendor.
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
          Vendor not found.
        </VAlert>
      </VCol>
    </VRow>
  </div>
</template>
