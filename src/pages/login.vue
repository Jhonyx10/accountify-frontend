<script setup lang="ts">
import { loginApi } from '@/utils/auth'
import AuthProvider from '@/views/pages/authentication/AuthProvider.vue'
import { useGenerateImageVariant } from '@core/composable/useGenerateImageVariant'
import authV2LoginIllustrationBorderedDark from '@images/pages/auth-v2-login-illustration-bordered-dark.png'
import authV2LoginIllustrationBorderedLight from '@images/pages/auth-v2-login-illustration-bordered-light.png'
import authV2LoginIllustrationDark from '@images/pages/auth-v2-login-illustration-dark.png'
import authV2LoginIllustrationLight from '@images/pages/auth-v2-login-illustration-light.png'
import authV2MaskDark from '@images/pages/misc-mask-dark.png'
import authV2MaskLight from '@images/pages/misc-mask-light.png'
import { VNodeRenderer } from '@layouts/components/VNodeRenderer'
import { themeConfig } from '@themeConfig'
import { $api } from '@/utils/api'

import { $api } from '@/utils/api'

definePage({
  meta: {
    layout: 'blank',
    public: true,
  },
})

const router = useRouter()
const userData = useCookie('userData')
const accessToken = useCookie('accessToken')

const form = ref({
  email: '',
  password: '',
  remember: false,
})

const isPasswordVisible = ref(false)
const errors = ref<any>({})
const loading = ref(false)

const login = async () => {
  loading.value = true
  errors.value = {}

  try {
    const response = await loginApi({
      email: form.value.email,
      password: form.value.password,
    })

    if (response.success) {
      // Store token and user data
      accessToken.value = response.access_token
      userData.value = response.user

      // Redirect based on backend-provided guard
      if (response.guard === 'customer') {
        await router.push('/dashboard')
      } else {
        await router.push('/dashboard')
      }
    }
  }
  catch (error: any) {
    if (error.status === 422) {
      errors.value = error._data.errors
      console.log(error)
    }
    else if (error.status === 401 || error.status === 403) {
      errors.value = { email: [error._data.message] }
      console.log(error)
    }
    else {
      errors.value = { email: ['An unexpected error occurred. Please try again.'] }
    }
  }
  finally {
    loading.value = false
  }
}

const authThemeImg = useGenerateImageVariant(
  authV2LoginIllustrationLight,
  authV2LoginIllustrationDark,
  authV2LoginIllustrationBorderedLight,
  authV2LoginIllustrationBorderedDark,
  true)

const authThemeMask = useGenerateImageVariant(authV2MaskLight, authV2MaskDark)

const router = useRouter()
const isLoading = ref(false)
const errorMessage = ref('')

const quickLogin = (email: string) => {
  form.value.email = email
  form.value.password = 'password'
}

const onLogin = async () => {
  if (!form.value.email || !form.value.password)
    return

  isLoading.value = true
  errorMessage.value = ''

  try {
    const { data, error } = await useApi('/api/login').post({
      email: form.value.email,
      password: form.value.password,
    }).json()

    if (error.value) {
      errorMessage.value = data.value?.message || 'Invalid login credentials'

      return
    }

    if (data.value && data.value.access_token) {
      const accessToken = useCookie('accessToken')
      const userData = useCookie('userData')

      accessToken.value = data.value.access_token
      userData.value = data.value.user

      router.push('/')
    }
  }
  catch (err) {
    console.error('Login error:', err)
    errorMessage.value = 'An unexpected error occurred. Please try again.'
  }
  finally {
    isLoading.value = false
  }
}
</script>

<template>
  <a href="javascript:void(0)">
    <div class="auth-logo d-flex align-center gap-x-3">
      <VNodeRenderer :nodes="themeConfig.app.logo" />
      <h1 class="auth-title">
        {{ themeConfig.app.title }}
      </h1>
    </div>
  </a>

  <VRow no-gutters class="auth-wrapper bg-surface">
    <VCol md="8" class="d-none d-md-flex">
      <div class="position-relative bg-background w-100 me-0">
        <div class="d-flex align-center justify-center w-100 h-100" style="padding-inline: 6.25rem;">
          <VImg max-width="613" :src="authThemeImg" class="auth-illustration mt-16 mb-2" />
        </div>

        <img class="auth-footer-mask flip-in-rtl" :src="authThemeMask" alt="auth-footer-mask" height="280" width="100">
      </div>
    </VCol>

    <VCol cols="12" md="4" class="auth-card-v2 d-flex align-center justify-center">
      <VCard flat :max-width="500" class="mt-12 mt-sm-0 pa-6">
        <VCardText>
          <h4 class="text-h4 mb-1">
            Welcome to <span class="text-capitalize">{{ themeConfig.app.title }}</span>! 👋🏻
          </h4>
          <p class="mb-0">
            Please sign-in to your account and start the adventure
          </p>
        </VCardText>
        <VCardText>
          <VForm @submit.prevent="login">
            <VRow>
              <!-- email -->
              <VCol cols="12">
                <VTextField v-model="form.email" autofocus label="Email or Username" type="email"
                  placeholder="johndoe@email.com" :error-messages="errors.email" />
              </VCol>

              <!-- password -->
              <VCol cols="12">
                <VTextField v-model="form.password" label="Password" placeholder="············"
                  :type="isPasswordVisible ? 'text' : 'password'" autocomplete="current-password"
                  :append-inner-icon="isPasswordVisible ? 'tabler-eye-off' : 'tabler-eye'"
                  @click:append-inner="isPasswordVisible = !isPasswordVisible" :error-messages="errors.password" />

                <div class="d-flex align-center flex-wrap justify-space-between my-6">
                  <VCheckbox v-model="form.remember" label="Remember me" />
                  <a class="text-primary" href="javascript:void(0)">
                    Forgot Password?
                  </a>
                </div>

                <VBtn block type="submit" :loading="loading">
                  Login
                </VBtn>

                <!-- Quick Login -->
                <div class="mt-4 d-flex gap-4">
                  <VBtn variant="tonal" color="secondary" size="small" class="flex-grow-1"
                    @click="quickLogin('superadmin@example.com')">
                    Super Admin
                  </VBtn>
                  <VBtn variant="tonal" color="secondary" size="small" class="flex-grow-1"
                    @click="quickLogin('company@example.com')">
                    Company
                  </VBtn>
                </div>
              </VCol>

              <!-- create account -->
              <VCol cols="12" class="text-body-1 text-center">
                <span class="d-inline-block">
                  New on our platform?
                </span>
                <router-link class="text-primary ms-1 d-inline-block text-body-1" to="/register">
                  Create an account
                </router-link>
              </VCol>

              <VCol cols="12" class="d-flex align-center">
                <VDivider />
                <span class="mx-4">or</span>
                <VDivider />
              </VCol>

              <!-- auth providers -->
              <VCol cols="12" class="text-center">
                <AuthProvider />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
</template>

<style lang="scss">
@use "@core/scss/template/pages/page-auth";
</style>
