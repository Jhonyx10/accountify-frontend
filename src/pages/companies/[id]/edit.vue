<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

definePage({
    meta: {
        layout: 'default',
        title: 'Edit Company',
    },
})

const router = useRouter()
const route = useRoute()

const form = ref({
    name: '',
    email: '',
    contact: '',
    tax_number: '',
    website: '',
    address: '',
    city: '',
    state: '',
    country: '',
    zip: '',
    status: 'Active',
})

const loadingForm = ref(true)
const loadingSubmit = ref(false)
const formRef = ref()

const rules = {
    required: (value: any) => !!value || 'Required.',
    email: (value: string) => {
        if (!value) return true
        const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        return pattern.test(value) || 'Invalid e-mail.'
    },
}

const statusOptions = ['Active', 'Inactive', 'Suspended']

const fetchCompanyData = async () => {
    try {
        loadingForm.value = true
        const companyId = route.params.id

        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // Mock data population
        form.value = {
            name: 'Acme Corporation',
            email: 'info@acmecorp.com',
            contact: '+1 555-0199',
            tax_number: 'TX-998877',
            website: 'https://acmecorp.com',
            address: '123 Business Rd, Suite 100',
            city: 'Metropolis',
            state: 'NY',
            country: 'USA',
            zip: '10001',
            status: 'Active',
        }

    } catch (error) {
        console.error('Error fetching company data:', error)
    } finally {
        loadingForm.value = false
    }
}

const submitForm = async () => {
    const { valid } = await formRef.value.validate()

    if (valid) {
        loadingSubmit.value = true
        try {
            // TODO: Replace with actual API call
            console.log('Submitting updated company:', form.value)

            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 500))

            router.push(`/companies/${route.params.id}`)
        } catch (error) {
            console.error('Error updating company:', error)
        } finally {
            loadingSubmit.value = false
        }
    }
}

onMounted(() => {
    fetchCompanyData()
})
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Edit Company
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Update corporate profile information
                </p>
            </div>
            <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/companies">
                Back to List
            </VBtn>
        </div>

        <!-- Skeleton -->
        <VRow v-if="loadingForm">
            <VCol cols="12" class="text-center">
                <VProgressCircular indeterminate color="primary" />
            </VCol>
        </VRow>

        <!-- Form -->
        <VForm v-else ref="formRef" @submit.prevent="submitForm">
            <VRow>
                <VCol cols="12" md="8">
                    <VCard title="Profile & Contact" class="mb-6">
                        <VCardText>
                            <VRow>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.name" label="Company Name" :rules="[rules.required]"
                                        required />
                                </VCol>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.tax_number" label="Tax ID / Registration Number" />
                                </VCol>

                                <VCol cols="12" md="4">
                                    <VTextField v-model="form.email" label="Corporate Email" type="email"
                                        :rules="[rules.required, rules.email]" required />
                                </VCol>
                                <VCol cols="12" md="4">
                                    <VTextField v-model="form.contact" label="Phone Number" :rules="[rules.required]"
                                        required />
                                </VCol>
                                <VCol cols="12" md="4">
                                    <VTextField v-model="form.website" label="Website URL" placeholder="https://" />
                                </VCol>
                            </VRow>
                        </VCardText>
                    </VCard>

                    <VCard title="Headquarters / Billing Address">
                        <VCardText>
                            <VRow>
                                <VCol cols="12">
                                    <VTextarea v-model="form.address" label="Street Address" rows="3"
                                        :rules="[rules.required]" required />
                                </VCol>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.city" label="City" :rules="[rules.required]" required />
                                </VCol>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.state" label="State/Province" :rules="[rules.required]"
                                        required />
                                </VCol>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.country" label="Country" :rules="[rules.required]"
                                        required />
                                </VCol>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.zip" label="Zip/Postal Code" :rules="[rules.required]"
                                        required />
                                </VCol>
                            </VRow>
                        </VCardText>
                    </VCard>
                </VCol>

                <!-- Sidebar / Meta -->
                <VCol cols="12" md="4">
                    <VCard title="Account Settings" class="h-100">
                        <VCardText>
                            <VSelect v-model="form.status" :items="statusOptions" label="System Status"
                                :rules="[rules.required]" required hint="Suspended accounts cannot log in."
                                persistent-hint />

                            <div class="mt-8">
                                <VBtn type="submit" color="primary" block size="large" :loading="loadingSubmit">
                                    Update Company
                                </VBtn>
                                <VBtn color="secondary" variant="tonal" block size="large" class="mt-4"
                                    :to="`/companies/${route.params.id}`">
                                    Cancel
                                </VBtn>
                            </div>
                        </VCardText>
                    </VCard>
                </VCol>
            </VRow>
        </VForm>
    </div>
</template>
