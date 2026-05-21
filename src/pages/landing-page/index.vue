<script setup lang="ts">
import { ref } from 'vue'
import { useModulePermission } from '@/plugins/casl/index'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    title: 'Landing Page CMS',
  },
})

const { canManage } = useModulePermission()
const activeTab = ref('hero')
const isSubmitting = ref(false)

const isMessageDialogVisible = ref(false)
const messageContent = ref('')

const showMessage = (message: string) => {
  messageContent.value = message
  isMessageDialogVisible.value = true
}

const settings = ref({
  hero_headline: 'The Ultimate Accounting Software',
  hero_subhead: 'Simplify your business finances effortlessly.',
  hero_cta_text: 'Start Free Trial',
  hero_cta_link: '/register',
})

const features = ref([
  { id: 1, title: 'Real-time Analytics', description: 'Monitor your cash flow instantly.' },
  { id: 2, title: 'Automated Invoicing', description: 'Get paid faster with auto reminders.' },
  { id: 3, title: 'Multi-currency', description: 'Conduct business globally without limits.' },
])

const testimonials = ref([
  { id: 1, name: 'Jane Doe', company: 'Acme Corp', text: 'Accountify changed the way we handle our books!' },
])

const saveSettings = () => {
  isSubmitting.value = true
  setTimeout(() => {
    isSubmitting.value = false
    showMessage('Landing Page Content Saved Successfully!')
  }, 600)
}

const addFeature = () => {
  features.value.push({ id: Date.now(), title: 'New Feature', description: 'Feature Description' })
}

const removeFeature = (index: number) => {
  features.value.splice(index, 1)
}

const addTestimonial = () => {
  testimonials.value.push({ id: Date.now(), name: 'Client Name', company: 'Company', text: 'Amazing service!' })
}

const removeTestimonial = (index: number) => {
  testimonials.value.splice(index, 1)
}
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Landing Page Content
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage the content shown on the public-facing landing page.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-device-floppy"
        :loading="isSubmitting"
        :disabled="!canManage('landing page')"
        @click="saveSettings"
      >
        Save Changes
      </VBtn>
    </div>

    <VCard>
      <VTabs
        v-model="activeTab"
        bg-color="transparent"
        class="px-2"
      >
        <VTab value="hero">
          Hero Section
        </VTab>
        <VTab value="features">
          Features
        </VTab>
        <VTab value="testimonials">
          Testimonials
        </VTab>
      </VTabs>
      <VDivider />

      <VWindow v-model="activeTab">
        <!-- HERO SETTINGS -->
        <VWindowItem
          value="hero"
          class="pa-6"
        >
          <VRow>
            <VCol cols="12">
              <VTextField
                v-model="settings.hero_headline"
                label="Headline"
                variant="outlined"
              />
            </VCol>
            <VCol cols="12">
              <VTextarea
                v-model="settings.hero_subhead"
                label="Sub-Headline"
                variant="outlined"
                rows="3"
              />
            </VCol>
            <VCol
              cols="12"
              md="6"
            >
              <VTextField
                v-model="settings.hero_cta_text"
                label="CTA Button Text"
                variant="outlined"
              />
            </VCol>
            <VCol
              cols="12"
              md="6"
            >
              <VTextField
                v-model="settings.hero_cta_link"
                label="CTA Button Link"
                variant="outlined"
              />
            </VCol>
          </VRow>
        </VWindowItem>

        <!-- FEATURES -->
        <VWindowItem
          value="features"
          class="pa-6"
        >
          <div class="d-flex justify-end mb-4">
            <VBtn
              color="primary"
              variant="tonal"
              prepend-icon="tabler-plus"
              :disabled="!canManage('landing page')"
              @click="addFeature"
            >
              Add Feature
            </VBtn>
          </div>

          <VRow
            v-for="(feature, index) in features"
            :key="feature.id"
            class="mb-4 align-center border rounded pa-2 mx-0 bg-surface"
          >
            <VCol
              cols="12"
              md="4"
            >
              <VTextField
                v-model="feature.title"
                label="Feature Title"
                variant="outlined"
                hide-details
              />
            </VCol>
            <VCol
              cols="12"
              md="7"
            >
              <VTextField
                v-model="feature.description"
                label="Description"
                variant="outlined"
                hide-details
              />
            </VCol>
            <VCol
              cols="12"
              md="1"
              class="text-right"
            >
              <IconBtn
                color="error"
                :disabled="!canManage('landing page')"
                @click="removeFeature(index)"
              >
                <VIcon icon="tabler-trash" />
              </IconBtn>
            </VCol>
          </VRow>
        </VWindowItem>

        <!-- TESTIMONIALS -->
        <VWindowItem
          value="testimonials"
          class="pa-6"
        >
          <div class="d-flex justify-end mb-4">
            <VBtn
              color="primary"
              variant="tonal"
              prepend-icon="tabler-plus"
              :disabled="!canManage('landing page')"
              @click="addTestimonial"
            >
              Add
              Testimonial
            </VBtn>
          </div>

          <VCard
            v-for="(test, index) in testimonials"
            :key="test.id"
            variant="outlined"
            class="mb-4"
          >
            <VCardText>
              <VRow>
                <VCol
                  cols="12"
                  md="5"
                >
                  <VTextField
                    v-model="test.name"
                    label="Client Name"
                    variant="outlined"
                    class="mb-4"
                    hide-details
                  />
                  <VTextField
                    v-model="test.company"
                    label="Company"
                    variant="outlined"
                    hide-details
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextarea
                    v-model="test.text"
                    label="Testimonial Body"
                    variant="outlined"
                    rows="4"
                    hide-details
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="1"
                  class="d-flex align-center justify-center border-s"
                >
                  <IconBtn
                    color="error"
                    :disabled="!canManage('landing page')"
                    @click="removeTestimonial(index)"
                  >
                    <VIcon icon="tabler-trash" />
                  </IconBtn>
                </VCol>
              </VRow>
            </VCardText>
          </VCard>
        </VWindowItem>
      </VWindow>
    </VCard>

    <MessageDialog
      v-model:is-dialog-visible="isMessageDialogVisible"
      :message="messageContent"
      color="success"
    />
  </div>
</template>
