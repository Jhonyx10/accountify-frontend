<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'

definePage({
    meta: {
        title: 'Manage Template Languages',
    },
})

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

// Fetch languages
const fetchLanguages = async () => {
    // MOCK DATA
    const mockLangs = [
        { id: 1, code: 'en', fullName: 'English' },
        { id: 2, code: 'es', fullName: 'Spanish' },
        { id: 3, code: 'fr', fullName: 'French' }
    ]
    systemLanguages.value = mockLangs
    selectedLangCode.value = 'en'
}

// Fetch template details
const fetchTemplateDetails = async () => {
    loading.value = true
    setTimeout(() => {
        template.value = {
            id: Number(id),
            name: 'Mock Template Name',
            slug: 'mock_template_name',
            created_at: '2026-03-01T12:00:00Z',
            languages: [
                { id: 101, lang: 'en', content: '<h1>Hello {name}</h1>\n<p>Welcome to our platform!</p>\n\n<p>Click <a href="{link}">here</a> to verify your account.</p>', variables: '{name}, {link}' },
                { id: 102, lang: 'es', content: '<h1>Hola {name}</h1>\n<p>¡Bienvenido a nuestra plataforma!</p>', variables: '{name}, {link}' }
            ]
        }
        loadLanguageContent()
        loading.value = false
    }, 500)
}

// Load content into editor based on selected language
const loadLanguageContent = () => {
    if (!template.value) return

    const existingLang = template.value.languages?.find(l => l.lang === selectedLangCode.value)
    if (existingLang) {
        content.value = existingLang.content || ''
        variables.value = existingLang.variables || ''
    } else {
        content.value = ''
        variables.value = ''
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
        alert('Content is required')
        return
    }

    try {
        isSaving.value = true
        await $api(`/notification-templates/${id}/language`, {
            method: 'PUT',
            body: {
                lang: selectedLangCode.value,
                content: content.value,
                variables: variables.value || null,
            },
        })

        // Refresh template details to get the newly saved data in the state
        await fetchTemplateDetails()
        alert('Template language content saved successfully!')
    } catch (error: any) {
        console.error('Error saving template language:', error)
        alert(error?.response?._data?.message || 'Failed to save template language content')
    } finally {
        isSaving.value = false
    }
}
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center mb-6">
            <VBtn icon="tabler-arrow-left" variant="text" class="mr-4" to="/templates/notification" />
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Manage Template Content
                </h2>
                <div class="d-flex align-center gap-2">
                    <span class="text-body-2 text-medium-emphasis">
                        {{ template?.name || 'Loading...' }}
                    </span>
                    <VChip size="small" variant="tonal" class="font-monospace">
                        {{ template?.slug || '...' }}
                    </VChip>
                </div>
            </div>
        </div>

        <VRow>
            <!-- Language Selector Sidebar -->
            <VCol cols="12" md="3">
                <VCard class="mb-4">
                    <VCardTitle class="text-h6 border-b pa-4">Select Language</VCardTitle>
                    <VCardText class="pa-4">
                        <p class="text-body-2 mb-4 text-medium-emphasis">
                            Edit content for a specific language instance of this template.
                        </p>

                        <VSelect v-model="selectedLangCode" :items="systemLanguages" item-title="fullName"
                            item-value="code" label="Language" variant="outlined" hide-details />
                    </VCardText>
                </VCard>

                <VCard>
                    <VCardTitle class="text-h6 border-b pa-4">Variables</VCardTitle>
                    <VCardText class="pa-4">
                        <p class="text-caption text-medium-emphasis mb-4">
                            Define the variables used in this template (e.g., {name}, {link}). This is mainly for
                            reference and internal parsing info.
                        </p>
                        <VTextarea v-model="variables" placeholder="e.g. {name}, {company}, {reset_link}" rows="4"
                            variant="outlined" hide-details />
                    </VCardText>
                </VCard>
            </VCol>

            <!-- Editor -->
            <VCol cols="12" md="9">
                <VCard :loading="loading">
                    <VCardTitle class="text-h6 border-b pa-4 d-flex justify-space-between align-center">
                        <span>Content Editor ({{systemLanguages.find(l => l.code === selectedLangCode)?.fullName ||
                            selectedLangCode}})</span>

                        <VChip v-if="template?.languages?.find(l => l.lang === selectedLangCode)" color="success"
                            size="small">
                            Translated
                        </VChip>
                        <VChip v-else color="warning" size="small">
                            Not Translated
                        </VChip>
                    </VCardTitle>
                    <VCardText class="pa-4">
                        <VTextarea v-model="content"
                            placeholder="Write your template content here... HTML is supported if the notification channel uses it."
                            rows="15" variant="outlined" hide-details auto-grow />
                    </VCardText>
                    <VCardActions class="pa-4 border-t d-flex justify-end">
                        <VBtn color="primary" variant="elevated" prepend-icon="tabler-device-floppy" :loading="isSaving"
                            @click="saveLanguageContent">
                            Save Changes
                        </VBtn>
                    </VCardActions>
                </VCard>
            </VCol>
        </VRow>
    </div>
</template>
