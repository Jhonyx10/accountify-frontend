<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'
import { useModulePermission } from '@/composables/useModulePermission'
import MessageDialog from '@/components/dialogs/MessageDialog.vue'

definePage({
  meta: {
    title: 'Manage Template Languages',
  },
})

const { canManage } = useModulePermission('notification templates')
const route = useRoute()
const router = useRouter()
const id = route.params.id as string

interface Language {
  id: number
  code: string
  fullName: string
}

interface TemplateLanguage {
  id?: number
  lang: string
  content: string
  variables: string | null
}

interface NotificationTemplate {
  id: number
  name: string
  slug: string
  created_at: string
  languages?: TemplateLanguage[]
}

const template = ref<NotificationTemplate | null>(null)
const systemLanguages = ref<Language[]>([])
const loading = ref(true)
const isSaving = ref(false)

const selectedLangCode = ref<string>('en')
const content = ref('')
const variables = ref('')

// Add Language State
const isAddLangDialogVisible = ref(false)
const newLang = ref({ code: '', fullName: '' })
const isAddingLang = ref(false)

const isMessageDialogVisible = ref(false)
const messageContent = ref('')
const messageTitle = ref('')
const messageColor = ref('success')
const messageIcon = ref('tabler-check')

const showMessage = (title: string, message: string, color = 'success', icon = 'tabler-check') => {
  messageTitle.value = title
  messageContent.value = message
  messageColor.value = color
  messageIcon.value = icon
  isMessageDialogVisible.value = true
}

const openAddLangDialog = () => {
  newLang.value = { code: '', fullName: '' }
  isAddLangDialogVisible.value = true
}

const submitNewLang = async () => {
  if (!newLang.value.code || !newLang.value.fullName) {
    showMessage('Validation', 'Please fill out both fields', 'warning', 'tabler-alert-triangle')

    return
  }

  isAddingLang.value = true
  try {
    await $api('/api/languages', {
      method: 'POST',
      body: newLang.value,
    })
    isAddLangDialogVisible.value = false
    await fetchLanguages()
    selectedLangCode.value = newLang.value.code
  }
  catch (err: any) {
    console.error(err)
    showMessage('Error', err?.response?._data?.message || 'Failed to add language', 'error', 'tabler-alert-circle')
  }
  finally {
    isAddingLang.value = false
  }
}

// Fetch languages
const fetchLanguages = async () => {
  try {
    const res = await $api('/api/languages')
    if (res.data) {
      systemLanguages.value = res.data

      const enLang = res.data.find((l: Language) => l.code === 'en')
      if (enLang)
        selectedLangCode.value = 'en'
      else if (res.data.length > 0)
        selectedLangCode.value = res.data[0].code
    }
  }
  catch (error: any) {
    console.error('Failed to fetch languages:', error)
  }
}

// Fetch template details
const fetchTemplateDetails = async () => {
  loading.value = true
  try {
    const response = await $api(`/api/notification-templates/${id}`)
    if (response.data) {
      template.value = response.data
      loadLanguageContent()
    }
  }
  catch (error: any) {
    console.error('Failed to fetch template details:', error)
  }
  finally {
    loading.value = false
  }
}

// Load content into editor based on selected language
const loadLanguageContent = async () => {
  if (!template.value)
    return

  const existingLang = template.value.languages?.find(l => l.lang === selectedLangCode.value)
  if (existingLang) {
    content.value = existingLang.content || ''
    variables.value = existingLang.variables || ''
  }
  else {
    const englishLang = template.value.languages?.find(l => l.lang === 'en')

    content.value = englishLang?.content || ''
    variables.value = englishLang?.variables || ''

    if (content.value && selectedLangCode.value !== 'en')
      await autoTranslate(true)
  }
}

// Watch language selector to reload content
watch(selectedLangCode, () => {
  loadLanguageContent()
})

onMounted(async () => {
  await fetchLanguages()
  await fetchTemplateDetails()
})

const saveLanguageContent = async () => {
  if (!content.value) {
    showMessage('Validation', 'Content is required', 'warning', 'tabler-alert-triangle')

    return
  }

  try {
    isSaving.value = true
    await $api(`/api/notification-templates/${id}/language`, {
      method: 'POST',
      body: {
        lang: selectedLangCode.value,
        content: content.value,
        variables: variables.value || null,
      },
    })

    // Refresh template details to get the newly saved data in the state
    await fetchTemplateDetails()
    showMessage('Success', 'Template language content saved successfully!')
  }
  catch (error: any) {
    console.error('Error saving template language:', error)
    showMessage('Error', error?.response?._data?.message || 'Failed to save template language content', 'error', 'tabler-alert-circle')
  }
  finally {
    isSaving.value = false
  }
}

const isTranslating = ref(false)

const autoTranslate = async (quiet: boolean | Event = false) => {
  const isQuiet = quiet === true
  if (!template.value?.languages)
    return
  const englishLang = template.value.languages.find(l => l.lang === 'en')
  if (!englishLang || !englishLang.content) {
    if (!isQuiet)
      showMessage('Translation Error', 'Cannot auto translate: No English base content found.', 'warning', 'tabler-alert-triangle')

    return
  }

  const targetLang = systemLanguages.value.find(l => l.code === selectedLangCode.value)?.fullName || selectedLangCode.value

  if (targetLang.toLowerCase() === 'english' || selectedLangCode.value === 'en') {
    if (!isQuiet)
      showMessage('Translation', 'Cannot translate English to English.', 'info', 'tabler-info-circle')

    return
  }

  const prompt = `Translate the following HTML notification template into ${targetLang}. Only return the exact translated HTML. Preserve all original HTML tags, indentation, and curly brace {variables}. Do not include markdown blocks like \`\`\`html.\n\n${englishLang.content}`

  isTranslating.value = true
  try {
    const res = await $api('/api/ai-generate', {
      method: 'POST',
      body: { prompt },
    })

    if (res.data?.content) {
      content.value = res.data.content
      if (!isQuiet)
        showMessage('Success', 'Translation populated! Please review and save.')
    }
  }
  catch (e: any) {
    console.error(e)
    if (!isQuiet)
      showMessage('Translation Failed', e?.response?._data?.message || 'Auto Translation failed. Check ChatGPT API Key in Settings.', 'error', 'tabler-alert-circle')
  }
  finally {
    isTranslating.value = false
  }
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center mb-6">
      <VBtn
        icon="tabler-arrow-left"
        variant="text"
        class="mr-4"
        to="/templates/notification"
      />
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Manage Template Content
        </h2>
        <div class="d-flex align-center gap-2">
          <span class="text-body-2 text-medium-emphasis">
            {{ template?.name || 'Loading...' }}
          </span>
          <VChip
            size="small"
            variant="tonal"
            class="font-monospace"
          >
            {{ template?.slug || '...' }}
          </VChip>
        </div>
      </div>
    </div>

    <VRow>
      <!-- Language Selector Sidebar -->
      <VCol
        cols="12"
        md="3"
      >
        <VCard class="mb-4">
          <VCardTitle class="text-h6 border-b pa-4">
            Select Language
          </VCardTitle>
          <VCardText class="pa-4">
            <p class="text-body-2 mb-4 text-medium-emphasis">
              Edit content for a specific language instance of this template.
            </p>

            <VSelect
              v-model="selectedLangCode"
              :items="systemLanguages"
              item-title="fullName"
              item-value="code"
              label="Language"
              variant="outlined"
              hide-details
            />

            <VBtn
              v-if="canManage"
              variant="tonal"
              class="mt-4"
              prepend-icon="tabler-plus"
              block
              color="primary"
              @click="openAddLangDialog"
            >
              Add New Language
            </VBtn>
          </VCardText>
        </VCard>

        <VCard>
          <VCardTitle class="text-h6 border-b pa-4">
            Variables
          </VCardTitle>
          <VCardText class="pa-4">
            <p class="text-caption text-medium-emphasis mb-4">
              Define the variables used in this template (e.g., {name}, {link}). This is mainly for
              reference and internal parsing info.
            </p>
            <VTextarea
              v-model="variables"
              placeholder="e.g. {name}, {company}, {reset_link}"
              rows="4"
              variant="outlined"
              hide-details
            />
          </VCardText>
        </VCard>
      </VCol>

      <!-- Editor -->
      <VCol
        cols="12"
        md="9"
      >
        <VCard :loading="loading || isTranslating">
          <VCardTitle class="text-h6 border-b pa-4 d-flex justify-space-between align-center">
            <span>Content Editor ({{ systemLanguages.find(l => l.code === selectedLangCode)?.fullName
              || selectedLangCode }})</span>

            <VChip
              v-if="template?.languages?.find(l => l.lang === selectedLangCode)"
              color="success"
              size="small"
            >
              Translated
            </VChip>
            <VChip
              v-else
              color="warning"
              size="small"
            >
              Not Translated
            </VChip>
          </VCardTitle>
          <VCardText class="pa-4">
            <VTextarea
              v-model="content"
              placeholder="Write your template content here... HTML is supported if the notification channel uses it."
              rows="15"
              variant="outlined"
              hide-details
              auto-grow
            />
          </VCardText>
          <VCardActions class="pa-4 border-t d-flex justify-end align-center">
            <VBtn
              v-if="selectedLangCode !== 'en'"
              color="info"
              variant="tonal"
              prepend-icon="tabler-language"
              class="mr-3"
              :loading="isTranslating"
              @click="autoTranslate"
            >
              Auto Translate
            </VBtn>

            <VBtn
              v-if="canManage"
              color="primary"
              variant="elevated"
              prepend-icon="tabler-device-floppy"
              :loading="isSaving"
              @click="saveLanguageContent"
            >
              Save Changes
            </VBtn>
          </VCardActions>
        </VCard>
      </VCol>
    </VRow>

    <VDialog
      v-model="isAddLangDialogVisible"
      max-width="400"
    >
      <VCard>
        <VCardTitle class="pa-4 border-b">
          Add Global Language
        </VCardTitle>
        <VCardText class="pa-4 mt-2">
          <VTextField
            v-model="newLang.code"
            label="Language Code (e.g., 'de')"
            placeholder="e.g. de"
            class="mb-4"
          />
          <VTextField
            v-model="newLang.fullName"
            label="Full Name"
            placeholder="e.g. German"
          />
        </VCardText>
        <VCardActions class="pa-4 border-t d-flex justify-end">
          <VBtn
            color="secondary"
            variant="outlined"
            @click="isAddLangDialogVisible = false"
          >
            Cancel
          </VBtn>
          <VBtn
            color="primary"
            variant="elevated"
            :loading="isAddingLang"
            @click="submitNewLang"
          >
            Save Language
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <MessageDialog
      v-model:is-dialog-visible="isMessageDialogVisible"
      :title="messageTitle"
      :message="messageContent"
      :color="messageColor"
      :icon="messageIcon"
    />
  </div>
</template>
