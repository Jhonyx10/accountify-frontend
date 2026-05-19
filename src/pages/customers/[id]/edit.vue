<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'
const route = useRoute()
const router = useRouter()

definePage({
    meta: {
        layout: 'default',
        title: 'Edit Customer',
    },
})

const form = ref({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    contact: '',
    tax_number: '',
    website: '',
    currency: 'PHP',
    status: 'active',
    billing_name: '',
    billing_phone: '',
    billing_zip: '',
    billing_address: '',
    billing_country: '',
    billing_state: '',
    billing_city: '',
    shipping_name: '',
    shipping_phone: '',
    shipping_zip: '',
    shipping_address: '',
    shipping_country: '',
    shipping_state: '',
    shipping_city: '',
    notes: '',
})

const loading = ref(true)
const saving = ref(false)
const formRef = ref()
const serverErrors = ref<Record<string, string>>({})

// Snackbar
const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref('success')

const rules = {
    required: (value: any) => !!value || 'Required.',
    email: (value: string) => {
        if (!value)
            return true
        const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[ ^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\])|(([a-z\-0-9]+\.)+[a-z]{2,}))$/i

        return pattern.test(value) || 'Invalid e-mail.'
    },
    confirmPassword: (value: string) => value === form.value.password || 'Passwords must match',
}

const fetchCustomer = async (id: string) => {
    loading.value = true
    try {
        const response = await $api(`/customers/${id}`)

        // Map response data
        const customer = response.data
        form.value = {
            name: customer.name || '',
            email: customer.email || '',
            contact: customer.contact || '',
            tax_number: customer.tax_number || '',
            website: customer.website || '',
            currency: customer.currency || 'PHP',
            status: customer.is_active ? 'active' : 'inactive',
            billing_name: customer.billing?.name || '',
            billing_phone: customer.billing?.phone || '',
            billing_zip: customer.billing?.zip || '',
            billing_address: customer.billing?.address || '',
            billing_country: customer.billing?.country || '',
            billing_state: customer.billing?.state || '',
            billing_city: customer.billing?.city || '',
            shipping_name: customer.shipping?.name || '',
            shipping_phone: customer.shipping?.phone || '',
            shipping_zip: customer.shipping?.zip || '',
            shipping_address: customer.shipping?.address || '',
            shipping_country: customer.shipping?.country || '',
            shipping_state: customer.shipping?.state || '',
            shipping_city: customer.shipping?.city || '',
            notes: customer.notes || '',
        }
    }
    catch (error) {
        console.error('Error fetching customer:', error)
    }
    finally {
        loading.value = false
    }
}

onMounted(() => {
    if (route.params.id)
        fetchCustomer(route.params.id as string)
})

const submitForm = async () => {
    const { valid } = await formRef.value.validate()
    if (!valid)
        return

    if (valid) {
        saving.value = true
        try {
            await $api(`/customers/${route.params.id}`, {
                method: 'PUT',
                body: form.value,
            })
            router.push(`/customers/${route.params.id}`)
        }
        catch (error) {
            snackbarText.value = 'Failed to update customer. Please try again.'
            snackbarColor.value = 'error'
            snackbar.value = true
        }
        finally {
            saving.value = false
        }
    }
}

// Function to copy billing address to shipping address
const copyBillingToShipping = () => {
    form.value.shipping_name = form.value.billing_name
    form.value.shipping_phone = form.value.billing_phone
    form.value.shipping_zip = form.value.billing_zip
    form.value.shipping_address = form.value.billing_address
    form.value.shipping_country = form.value.billing_country
    form.value.shipping_state = form.value.billing_state
    form.value.shipping_city = form.value.billing_city
}
</script>

<template>
    <div>
        <!-- Page Header -->
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">
                    Edit Customer
                </h2>
                <p class="text-body-2 text-medium-emphasis">
                    Update existing customer profile
                </p>
            </div>
            <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/customers">
                Back to Customers
            </VBtn>
        </div>

        <!-- Loading State -->
        <VCard v-if="loading" class="pa-6 text-center">
            <VProgressCircular indeterminate color="primary" />
        </VCard>

        <!-- Form -->
        <VForm v-else ref="formRef" @submit.prevent="submitForm">
            <VRow>
                <!-- Basic Info -->
                <VCol cols="12">
                    <VCard title="Basic Information">
                        <VCardText>
                            <VRow>
                                <VCol cols="12" md="4">
                                    <VTextField v-model="form.name" label="Company / Name" :rules="[rules.required]"
                                        required />
                                </VCol>
                                <VCol cols="12" md="4">
                                    <VTextField v-model="form.contact" label="Contact Number" :rules="[rules.required]"
                                        required />
                                </VCol>
                                <VCol cols="12" md="4">
                                    <VTextField v-model="form.email" label="Email" type="email" :rules="[rules.email]"
                                        required />
                                </VCol>
                                <VCol cols="12" md="4">
                                    <VTextField v-model="form.password" label="New Password (optional)"
                                        type="password" />
                                </VCol>
                                <VCol cols="12" md="4">
                                    <VTextField v-model="form.password_confirmation" label="Confirm Password"
                                        type="password" :rules="[rules.confirmPassword]" />
                                </VCol>
                                <VCol cols="12" md="4">
                                    <VTextField v-model="form.tax_number" label="Tax Number" />
                                </VCol>
                                <VCol cols="12" md="4">
                                    <VTextField v-model="form.website" label="Website" />
                                </VCol>
                                <VCol cols="12" md="4">
                                    <VSelect v-model="form.currency" :items="['PHP', 'USD', 'EUR', 'GBP']"
                                        label="Default Currency" />
                                </VCol>
                                <VCol cols="12" md="4">
                                    <VSelect v-model="form.status" :items="['active', 'inactive']" label="Status" />
                                </VCol>
                                <VCol cols="12">
                                    <VTextarea v-model="form.notes" label="Private Notes" rows="2" />
                                </VCol>
                            </VRow>
                        </VCardText>
                    </VCard>
                </VCol>

                <!-- Billing & Shipping Details -->
                <VCol cols="12" md="6">
                    <VCard title="Billing Address">
                        <VCardText>
                            <VRow>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.billing_name" label="Name" :rules="[rules.required]"
                                        required />
                                </VCol>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.billing_phone" label="Phone" :rules="[rules.required]"
                                        required />
                                </VCol>
                                <VCol cols="12">
                                    <VTextarea v-model="form.billing_address" label="Address" rows="3"
                                        :rules="[rules.required]" required />
                                </VCol>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.billing_city" label="City" :rules="[rules.required]"
                                        required />
                                </VCol>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.billing_state" label="State" :rules="[rules.required]"
                                        required />
                                </VCol>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.billing_country" label="Country" :rules="[rules.required]"
                                        required />
                                </VCol>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.billing_zip" label="Zip Code" :rules="[rules.required]"
                                        required />
                                </VCol>
                            </VRow>
                        </VCardText>
                    </VCard>
                </VCol>

                <VCol cols="12" md="6">
                    <VCard>
                        <VCardItem class="d-flex justify-space-between align-center">
                            <VCardTitle>Shipping Address</VCardTitle>
                            <VBtn size="small" variant="tonal" prepend-icon="tabler-copy"
                                @click="copyBillingToShipping">
                                Copy Billing
                            </VBtn>
                        </VCardItem>
                        <VCardText>
                            <VRow>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.shipping_name" label="Name" />
                                </VCol>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.shipping_phone" label="Phone" />
                                </VCol>
                                <VCol cols="12">
                                    <VTextarea v-model="form.shipping_address" label="Address" rows="3" />
                                </VCol>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.shipping_city" label="City" />
                                </VCol>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.shipping_state" label="State" />
                                </VCol>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.shipping_country" label="Country" />
                                </VCol>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.shipping_zip" label="Zip Code" />
                                </VCol>
                            </VRow>
                        </VCardText>
                    </VCard>
                </VCol>

                <!-- Submit Button -->
                <VCol cols="12" class="d-flex gap-4 mb-10">
                    <VBtn type="submit" color="primary" :loading="saving">
                        Update Customer
                    </VBtn>
                    <VBtn color="secondary" variant="tonal" :to="`/customers/${route.params.id}`">
                        Cancel
                    </VBtn>
                </VCol>
            </VRow>
        </VForm>

        <!-- Snackbar -->
        <VSnackbar v-model="snackbar" :color="snackbarColor" :timeout="3000">
            {{ snackbarText }}
        </VSnackbar>
    </div>
</template>
