<script setup lang="ts">
import { useSnackbar } from '@/composables/useSnackbar'

const { isVisible, message, color } = useSnackbar()
</script>

<template>
  <VSnackbar
    v-model="isVisible"
    :color="color"
    location="top end"
    variant="flat"
    :timeout="-1"
  >
    {{ message }}

    <template #actions>
      <VBtn
        icon="tabler-x"
        size="x-small"
        color="white"
        variant="text"
        @click="isVisible = false"
      />
    </template>
  </VSnackbar>
</template>
