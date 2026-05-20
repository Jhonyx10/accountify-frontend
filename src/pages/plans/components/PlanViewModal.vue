<script setup lang="ts">
interface Plan {
  id: number
  name: string
  price: number
  duration: string
  max_users: number
  max_customers: number
  max_venders: number
  max_invoices: number
  storage_limit: number
  trial: string
  trial_days?: number
  is_disable: number
  users_count?: number
  description?: string
  enable_chatgpt?: string
}

const props = defineProps<{
  isDialogVisible: boolean
  selectedPlan: Plan | null
}>()

const emit = defineEmits<{
  (e: 'update:isDialogVisible', val: boolean): void
}>()

const formatLimit = (val: number | undefined) => {
  if (val === undefined)
    return '0'

  return val < 0 ? 'Unlimited' : val
}

const isTrialEnabled = (plan: Plan | null) =>
  plan?.trial === '1' || plan?.trial === 'on'

const isChatGptEnabled = (plan: Plan | null) =>
  plan?.enable_chatgpt === '1' || plan?.enable_chatgpt === 'on'
</script>

<template>
  <VDialog
    :model-value="isDialogVisible"
    max-width="700px"
    @update:model-value="emit('update:isDialogVisible', $event)"
  >
    <VCard v-if="selectedPlan">
      <VCardTitle class="pa-6 border-b d-flex justify-space-between align-center bg-light-primary">
        <div class="d-flex align-center gap-3">
          <VIcon
            icon="tabler-package"
            color="primary"
            size="28"
          />
          <div>
            <div class="text-h6 font-weight-bold">
              {{ selectedPlan.name }}
            </div>
            <div class="text-caption text-medium-emphasis">
              Plan Configuration Details
            </div>
          </div>
        </div>
        <VBtn
          icon="tabler-x"
          variant="tonal"
          color="secondary"
          size="small"
          @click="emit('update:isDialogVisible', false)"
        />
      </VCardTitle>

      <VCardText class="pa-6">
        <VRow class="mb-4">
          <VCol
            cols="12"
            sm="6"
          >
            <div class="pa-4 rounded border d-flex align-center">
              <VAvatar
                color="primary"
                variant="tonal"
                class="me-4"
                rounded
              >
                <VIcon icon="tabler-coin-peseta" />
              </VAvatar>
              <div>
                <p class="text-caption mb-0 text-medium-emphasis">
                  Pricing
                </p>
                <h4 class="text-h5 font-weight-bold">
                  ₱{{ Number(selectedPlan.price).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                  <span class="text-caption">/ {{ selectedPlan.duration }}</span>
                </h4>
              </div>
            </div>
          </VCol>
          <VCol
            cols="12"
            sm="6"
          >
            <div class="pa-4 rounded border d-flex align-center">
              <VAvatar
                :color="selectedPlan.is_disable ? 'error' : 'success'"
                variant="tonal"
                class="me-4"
                rounded
              >
                <VIcon :icon="selectedPlan.is_disable ? 'tabler-circle-x' : 'tabler-circle-check'" />
              </VAvatar>
              <div>
                <p class="text-caption mb-0 text-medium-emphasis">
                  Status
                </p>
                <VChip
                  :color="selectedPlan.is_disable ? 'error' : 'success'"
                  size="small"
                  label
                >
                  {{ selectedPlan.is_disable ? 'Disabled' : 'Active' }}
                </VChip>
              </div>
            </div>
          </VCol>
        </VRow>

        <h3 class="text-subtitle-1 font-weight-bold mb-3 d-flex align-center">
          <VIcon
            icon="tabler-adjustments-horizontal"
            size="18"
            class="me-2"
          />
          Usage Limits
        </h3>

        <VRow class="mb-6">
          <VCol
            v-for="(limit, index) in [
              { label: 'Users', val: formatLimit(selectedPlan.max_users), icon: 'tabler-users' },
              { label: 'Customers', val: formatLimit(selectedPlan.max_customers), icon: 'tabler-user-heart' },
              { label: 'Vendors', val: formatLimit(selectedPlan.max_venders), icon: 'tabler-building-store' },
              { label: 'Invoices', val: formatLimit(selectedPlan.max_invoices), icon: 'tabler-file-invoice' },
              { label: 'Storage', val: `${formatLimit(selectedPlan.storage_limit)} GB`, icon: 'tabler-database' },
              { label: 'Trial', val: isTrialEnabled(selectedPlan) ? `${selectedPlan.trial_days} Days` : 'None', icon: 'tabler-clock-play' },
            ]"
            :key="index"
            cols="6"
            md="4"
          >
            <div class="d-flex align-center">
              <VIcon
                :icon="limit.icon"
                size="16"
                class="me-2 text-primary"
              />
              <div>
                <div class="text-caption text-medium-emphasis">
                  {{ limit.label }}
                </div>
                <div class="text-body-2 font-weight-medium">
                  {{ limit.val }}
                </div>
              </div>
            </div>
          </VCol>
        </VRow>

        <VDivider class="mb-4" />

        <div class="mb-4">
          <div class="d-flex align-center mb-2">
            <VIcon
              icon="tabler-robot"
              class="me-2"
              size="20"
              :color="isChatGptEnabled(selectedPlan) ? 'info' : 'secondary'"
            />
            <span class="font-weight-medium">ChatGPT Integration:</span>
            <VChip
              class="ms-2"
              :color="isChatGptEnabled(selectedPlan) ? 'info' : 'secondary'"
              size="x-small"
              variant="flat"
            >
              {{ isChatGptEnabled(selectedPlan) ? 'ENABLED' : 'DISABLED' }}
            </VChip>
          </div>
        </div>

        <div class="bg-light rounded pa-4">
          <div class="text-subtitle-2 font-weight-bold mb-1 text-uppercase text-caption">
            Description
          </div>
          <p class="text-body-2 mb-0">
            {{ selectedPlan.description || 'No description provided for this plan.' }}
          </p>
        </div>
      </VCardText>
    </VCard>
  </VDialog>
</template>

<style scoped>
.bg-light-primary {
  background-color: rgb(var(--v-theme-primary), 0.05);
}
.bg-light {
  background-color: rgb(var(--v-theme-on-surface), 0.03);
}
.gap-3 {
  gap: 12px;
}
</style>
