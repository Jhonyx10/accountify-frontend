<script setup lang="ts">
/**
 * Renders slot content only when the user has `manage` permission for the module.
 * @example <CanManage subject="customers"><VBtn>Add</VBtn></CanManage>
 */
const props = defineProps<{
  subject?: string
}>()

const { canManage } = useModulePermission(props.subject)
</script>

<template>
  <slot v-if="canManage" />
</template>
