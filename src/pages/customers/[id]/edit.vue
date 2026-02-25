<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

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
    phone: '',
    website: '',
    billing_address: '',
    shipping_address: '',
    currency: 'PHP',
    notes: '',
    status: 'active',
})

const loading = ref(true)
const saving = ref(false)
const formRef = ref()

const rules = {
    required: (value: any) => !!value || 'Required.',
    email: (value: string) => {
        const pattern = /^(([^\s"(),.:;<>@[\\\]]+(\.[^\s"(),.:;<>@[\\\]]+)*)|(".+"))@((\[(?:\d{1,3}\.){3}\d{1,3}])|(([\w-]+\.)+[a-zA-Z]{2,}))$/
        return !value || pattern.test(value) || 'Invalid e-mail.'
    },
}

const fetchCustomer = async (id: string) => {
    loading.value = true
    try {
        setTimeout(() => {
            form.value = {
                name: 'Wayne Enterprises',
                email: 'billing@wayne.com',
                phone: '+1 555-0100',
                website: 'https://wayneenterprises.com',
                billing_address: '1007 Mountain Drive, Gotham City',
                shipping_address: '',
                currency: 'PHP',
                notes: '',
                status: 'active',
            }
            loading.value = false
        }, 500)
    } catch (error) {
        console.error('Error fetching customer:', error)
        loading.value = false
    }
}

onMounted(() => {
    if (route.params.id) {
        fetchCustomer(route.params.id as string)
    }
})

const submitForm = async () => {
    const { valid } = await formRef.value.validate()

    if (valid) {
        saving.value = true
        try {
            console.log('Updating customer:', form.value)
            await new Promise(resolve => setTimeout(resolve, 500))
            router.push(`/customers/${route.params.id}`)
        } catch (error) {
            console.error('Error updating customer:', error)
        } finally {
            saving.value = false
        }
    }
}
</script>

<template>
    <div>
        <div class="d-flex align-center justify-space-between mb-6">
            <div>
                <h2 class="text-h4 font-weight-bold mb-1">Edit Customer</h2>
                <p class="text-body-2 text-medium-emphasis">Update existing customer profile</p>
            </div>
            <VBtn color="secondary" variant="tonal" prepend-icon="tabler-arrow-left" to="/customers">
                Back to Customers
            </VBtn>
        </div>

        <VCard v-if="loading" class="pa-6 text-center">
            <VProgressCircular indeterminate color="primary" />
        </VCard>

        <VRow v-else justify="center">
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
                                    <VBtn color="secondary" variant="tonal" :to="`/customers/${route.params.id}`">Cancel
                                    </VBtn>
                                    <VBtn type="submit" color="primary" :loading="saving">Update Customer</VBtn>
                                </VCol>
                            </VRow>
                        </VForm>
                    </VCardText>
                </VCard>
            </VCol>
        </VRow>
    </div>
</template>
