<script setup lang="ts">
import { useTheme } from 'vuetify'
import ScrollToTop from '@core/components/ScrollToTop.vue'
import initCore from '@core/initCore'
import { initConfigStore, useConfigStore } from '@core/stores/config'
import { hexToRgb } from '@core/utils/colorConverter'

// Hydrate permissions to store and CASL on app load
import { useAuthStore } from '@/stores/authStore'
import { buildAbilityRules, useAppAbility } from '@/plugins/casl'

const { global } = useTheme()

// ℹ️ Sync current theme with initial loader theme
initCore()
initConfigStore()

const configStore = useConfigStore()

const userData = useCookie<any>('userData')
if (userData.value) {
  const ability = useAppAbility()

  ability.update(buildAbilityRules(userData.value))

  const authStore = useAuthStore()

  authStore.setAuth(userData.value)
}
</script>

<template>
  <VLocaleProvider :rtl="configStore.isAppRTL">
    <!-- ℹ️ This is required to set the background color of active nav link based on currently active global theme's primary -->
    <VApp :style="`--v-global-theme-primary: ${hexToRgb(global.current.value.colors.primary)}`">
      <RouterView />

      <ScrollToTop />
      <AppSnackbar />
    </VApp>
  </VLocaleProvider>
</template>
