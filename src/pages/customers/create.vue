<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

definePage({
    meta: {
        layout: 'default',
        title: 'Create Customer',
    },
})

const form = ref({
    name: '',
    email: '',
    phone: '',
    website: '',
    billing_address: '',
    shipping_address: '',
    currency: 'PHP',
    notes: '',
    status: 'active',
})

const loading = ref(false)
const formRef = ref()

const rules = {
    required: (value: any) => !!value || 'Required.',
    email: (value: string) => {
        const pattern = /^(([^\s"(),.:;<>@[\\\]]+(\.[^\s"(),.:;<>@[\\\]]+)*)|(".+"))@((\[(?:\d{1,3}\.){3}\d{1,3}])|(([\w-]+\.)+[a-zA-Z]{2,}))$/
        return !value || pattern.test(value) || 'Invalid e-mail.'
    },
}

const submitForm = async () => {
    const { valid } = await formRef.value.validate()

    if (valid) {
        loading.value = true
        try {
            // Mock API call
            console.log('Submitting customer:', form.value)
            await new Promise(resolve => setTimeout(resolve, 500))
            router.push('/customers')
        } catch (error) {
            console.error('Error creating customer:', error)
        } finally {
            loading.value = false
        }
    }
}
</script>

<template>
    <div>
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">Add Customer</h2>
                <p class="text-body-2 text-medium-emphasis">Create a new customer profile</p>
            </div>
            <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/customers">
                Back to Customers
            </VBtn>
        </div>

        <VRow justify="center">
            <VCol cols="12" md="8">
                <VCard>
                    <VCardText class="pa-6">
                        <VForm ref="formRef" @submit.prevent="submitForm">
                            <VRow>
                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.name" label="Company / Name" :rules="[rules.required]"
                                        required />
                                </VCol>

                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.email" label="Email" type="email"
                                        :rules="[rules.email]" />
                                </VCol>

                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.phone" label="Phone" />
                                </VCol>

                                <VCol cols="12" md="6">
                                    <VTextField v-model="form.website" label="Website" />
                                </VCol>

                                <VCol cols="12" md="6">
                                    <VSelect v-model="form.currency" :items="['PHP', 'USD', 'EUR', 'GBP']"
                                        label="Default Currency" />
                                </VCol>

                                <VCol cols="12" md="6">
                                    <VSelect v-model="form.status" :items="['active', 'inactive']" label="Status" />
                                </VCol>

                                <VCol cols="12">
                                    <VTextarea v-model="form.billing_address" label="Billing Address" rows="3" />
                                </VCol>

                                <VCol cols="12">
                                    <VTextarea v-model="form.shipping_address" label="Shipping Address (Optional)"
                                        rows="3" />
                                </VCol>

                                <VCol cols="12">
                                    <VTextarea v-model="form.notes" label="Private Notes" rows="2" />
                                </VCol>

                                <VCol cols="12" class="d-flex justify-end gap-4 mt-4">
                                    <VBtn color="secondary" variant="tonal" to="/customers">Cancel</VBtn>
                                    <VBtn type="submit" color="primary" :loading="loading">Save Customer</VBtn>
                                </VCol>
                            </VRow>
                        </VForm>
                    </VCardText>
                </VCard>
            </VCol>
        </VRow>
    </div>
</template>
