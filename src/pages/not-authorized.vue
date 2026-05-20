<script setup lang="ts">
definePage({
  meta: {
    layout: 'blank',
    title: 'Not Authorized',
  },
})
</script>

<template>
  <div class="misc-wrapper">
    <div class="misc-avatar w-100 text-center">
      <VIcon
        icon="tabler-lock"
        size="120"
        color="warning"
      />
    </div>
    <div class="misc-content text-center">
      <h4 class="text-h4 mb-2">
        You are not authorized!
      </h4>
      <p class="text-body-1 mb-6">
        You do not have permission to view this page. Contact your administrator if you believe this is a mistake.
      </p>
      <VBtn to="/">
        Back to Dashboard
      </VBtn>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.misc-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-block-size: 100dvh;
  padding: 1.5rem;
}

.misc-avatar {
  margin-block-end: 1.5rem;
}
</style>
