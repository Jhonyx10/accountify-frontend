<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{
  isDialogVisible: boolean
  dialogMode: 'add' | 'edit'
  form: any
  isSubmitting: boolean
}>()

const emit = defineEmits<{
  (e: 'update:isDialogVisible', val: boolean): void
  (e: 'submit', payload: any): void
}>()

const internalForm = ref({ ...props.form })

// Sync internal form when prop changes
watch(() => props.form, newVal => {
  internalForm.value = { ...newVal }
}, { deep: true })

const durationOptions = ['Monthly', 'Yearly', 'Lifetime']
const formRef = ref()

const rules = {
  required: (v: any) => (v !== null && v !== undefined && v !== '') || 'Required',
}

const submitForm = async () => {
  if (!formRef.value)
    return

  // 2. The child does the heavy lifting of validation
  const { valid } = await formRef.value.validate()

  if (valid) {
    // 3. Send the data to the parent
    emit('submit', internalForm.value)
  }
}
</script>

<template>
  <VDialog
    :model-value="isDialogVisible"
    max-width="850px"
    persistent
    @update:model-value="emit('update:isDialogVisible', $event)"
  >
    <VCard>
      <VCardTitle class="pa-6 border-b d-flex justify-space-between align-center bg-light">
        <div class="d-flex align-center gap-3">
          <VAvatar
            color="primary"
            variant="tonal"
            size="40"
          >
            <VIcon :icon="dialogMode === 'add' ? 'tabler-package-plus' : 'tabler-edit'" />
          </VAvatar>
          <div>
            <div class="text-h6 font-weight-bold">
              {{ dialogMode === 'add' ? 'Create New Plan' : 'Edit Plan Details' }}
            </div>
            <div class="text-caption">
              Define pricing and resource limitations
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
        <VForm
          ref="formRef"
          @submit.prevent="submitForm"
        >
          <VRow>
            <VCol cols="12">
              <h3 class="text-subtitle-1 font-weight-bold mb-4 d-flex align-center">
                <VIcon
                  icon="tabler-info-circle"
                  size="18"
                  class="me-2 text-primary"
                />
                General Information
              </h3>
            </VCol>

            <VCol
              cols="12"
              md="6"
            >
              <VTextField
                v-model="internalForm.name"
                label="Plan Name"
                placeholder="e.g. Professional Tier"
                prepend-inner-icon="tabler-type"
                :rules="[rules.required]"
              />
            </VCol>

            <VCol
              cols="12"
              md="3"
            >
              <VTextField
                v-model.number="internalForm.price"
                label="Price"
                type="number"
                prefix="₱"
                placeholder="0.00"
                :rules="[rules.required]"
              />
            </VCol>

            <VCol
              cols="12"
              md="3"
            >
              <VSelect
                v-model="internalForm.duration"
                :items="durationOptions"
                label="Billing Cycle"
                prepend-inner-icon="tabler-calendar-repeat"
                :rules="[rules.required]"
              />
            </VCol>

            <VCol cols="12">
              <VTextarea
                v-model="internalForm.description"
                label="Plan Description"
                placeholder="What makes this plan special?"
                rows="2"
                prepend-inner-icon="tabler-align-left"
                variant="outlined"
              />
            </VCol>

            <VDivider class="my-4 mx-3" />

            <VCol cols="12">
              <div class="d-flex justify-space-between align-center mb-4">
                <h3 class="text-subtitle-1 font-weight-bold d-flex align-center">
                  <VIcon
                    icon="tabler-chart-arrows"
                    size="18"
                    class="me-2 text-primary"
                  />
                  Resource Limits
                </h3>
                <VChip
                  size="x-small"
                  color="secondary"
                  variant="flat"
                >
                  USE -1 FOR UNLIMITED
                </VChip>
              </div>
            </VCol>

            <VCol
              v-for="(field, i) in [
                { key: 'max_users', label: 'Max Users', icon: 'tabler-users' },
                { key: 'max_customers', label: 'Max Customers', icon: 'tabler-user-heart' },
                { key: 'max_venders', label: 'Max Vendors', icon: 'tabler-building-store' },
                { key: 'max_invoices', label: 'Max Invoices', icon: 'tabler-file-invoice' },
                { key: 'storage_limit', label: 'Storage (GB)', icon: 'tabler-database' },
              ]"
              :key="i"
              cols="12"
              sm="6"
              md="4"
            >
              <VTextField
                v-model.number="internalForm[field.key]"
                :label="field.label"
                type="number"
                :prepend-inner-icon="field.icon"
                density="comfortable"
                :rules="[rules.required]"
              />
            </VCol>

            <VDivider class="my-4 mx-3" />

            <VCol
              cols="12"
              md="6"
            >
              <h3 class="text-subtitle-1 font-weight-bold mb-4 d-flex align-center">
                <VIcon
                  icon="tabler-settings"
                  size="18"
                  class="me-2 text-primary"
                />
                Plan Configuration
              </h3>

              <div class="pa-4 rounded border mb-4">
                <VSwitch
                  v-model="internalForm.trial"
                  :true-value="1"
                  :false-value="0"
                  label="Enable Free Trial"
                  color="primary"
                  hide-details
                />
                <VExpandTransition>
                  <div
                    v-if="internalForm.trial == 1 || internalForm.trial === 'on'"
                    class="mt-4 pt-4 border-t"
                  >
                    <VTextField
                      v-model.number="internalForm.trial_days"
                      label="Trial Duration (Days)"
                      type="number"
                      suffix="Days"
                      prepend-inner-icon="tabler-clock-play"
                      density="compact"
                    />
                  </div>
                </VExpandTransition>
              </div>

              <div class="pa-4 rounded border">
                <VSwitch
                  v-model="internalForm.enable_chatgpt"
                  :true-value="1"
                  :false-value="0"
                  label="AI Features (ChatGPT)"
                  color="info"
                  hide-details
                />
              </div>
            </VCol>

            <VCol
              cols="12"
              md="6"
            >
              <h3 class="text-subtitle-1 font-weight-bold mb-4 d-flex align-center">
                <VIcon
                  :icon="internalForm.is_disable ? 'tabler-eye-off' : 'tabler-eye'"
                  size="18"
                  :class="internalForm.is_disable ? 'me-2 text-error' : 'me-2 text-success'"
                />
                Visibility & Status
              </h3>

              <VCard
                variant="flat"
                class="pa-4 border transition-all"
                :class="[
                  internalForm.is_disable ? 'bg-light-error border-error' : 'bg-light-success border-success',
                ]"
                rounded="lg"
              >
                <div class="d-flex align-center justify-space-between">
                  <div class="d-flex align-center">
                    <VAvatar
                      :color="internalForm.is_disable ? 'error' : 'success'"
                      variant="tonal"
                      size="42"
                      class="me-3"
                    >
                      <VIcon
                        :icon="internalForm.is_disable ? 'tabler-circle-x' : 'tabler-circle-check'"
                        size="24"
                      />
                    </VAvatar>

                    <div>
                      <div class="d-flex align-center gap-2">
                        <span class="font-weight-bold text-subtitle-1">
                          {{ internalForm.is_disable ? 'Plan is Inactive' : 'Plan is Active' }}
                        </span>
                        <VChip
                          :color="internalForm.is_disable ? 'error' : 'success'"
                          size="x-small"
                          variant="flat"
                          class="text-uppercase"
                        >
                          {{ internalForm.is_disable ? 'Hidden' : 'Live' }}
                        </VChip>
                      </div>
                      <div
                        class="text-caption text-medium-emphasis mt-1"
                        style="max-width: 200px; line-height: 1.2;"
                      >
                        {{ internalForm.is_disable
                          ? 'New customers cannot see or subscribe to this plan.'
                          : 'This plan is currently visible on the registration page.'
                        }}
                      </div>
                    </div>
                  </div>

                  <VSwitch
                    v-model="internalForm.is_disable"
                    :true-value="1"
                    :false-value="0"
                    :color="internalForm.is_disable ? 'error' : 'success'"
                    inset
                    hide-details
                  />
                </div>
              </VCard>
            </VCol>
          </VRow>
        </VForm>
      </VCardText>

      <VCardActions class="pa-6 border-t d-flex justify-end gap-3">
        <VBtn
          variant="text"
          color="secondary"
          @click="emit('update:isDialogVisible', false)"
        >
          Cancel
        </VBtn>
        <VBtn
          color="primary"
          variant="elevated"
          :loading="isSubmitting"
          prepend-icon="tabler-check"
          min-width="140"
          @click="submitForm"
        >
          {{ dialogMode === 'add' ? 'Create Plan' : 'Save Changes' }}
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<style scoped>
.bg-light {
  background-color: rgb(var(--v-theme-on-surface), 0.02);
}

.gap-3 {
  gap: 12px;
}

.border-t {
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
</style>
