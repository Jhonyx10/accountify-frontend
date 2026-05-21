<script setup lang="ts">
interface Props {
  message: string
  isDialogVisible: boolean
  title?: string
  color?: string
  icon?: string
}

interface Emit {
  (e: 'update:isDialogVisible', value: boolean): void
  (e: 'close'): void
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Notification',
  color: 'primary',
  icon: 'tabler-info-circle',
})

const emit = defineEmits<Emit>()

const updateModelValue = (val: boolean) => {
  emit('update:isDialogVisible', val)
}

const onClose = () => {
  emit('close')
  updateModelValue(false)
}
</script>

<template>
  <VDialog
    max-width="400"
    :model-value="props.isDialogVisible"
    @update:model-value="updateModelValue"
  >
    <VCard class="text-center px-10 py-6">
      <VCardText>
        <VBtn
          icon
          variant="outlined"
          :color="props.color"
          class="my-4"
          style="block-size: 88px; inline-size: 88px; pointer-events: none;"
        >
          <VIcon
            :icon="props.icon"
            size="48"
          />
        </VBtn>

        <h6 class="text-lg font-weight-medium mb-2">
          {{ props.title }}
        </h6>
        <p class="text-body-1 text-medium-emphasis">
          {{ props.message }}
        </p>
      </VCardText>

      <VCardText class="d-flex align-center justify-center">
        <VBtn
          variant="elevated"
          @click="onClose"
        >
          OK
        </VBtn>
      </VCardText>
    </VCard>
  </VDialog>
</template>
