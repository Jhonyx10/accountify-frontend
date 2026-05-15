<script setup lang="ts">
import { ref, watch } from 'vue'
import { VForm } from 'vuetify/components/VForm'

interface Tax {
    id?: number
    name: string
    rate: number | string
    type: string
}

interface Props {
    tax?: Tax
    isDialogVisible: boolean
}

interface Emit {
    (e: 'update:isDialogVisible', value: boolean): void
    (e: 'submit', value: Tax): void
}

const props = withDefaults(defineProps<Props>(), {
    tax: () => ({
        name: '',
        rate: '',
        type: 'Exclusive',
    }),
})

const emit = defineEmits<Emit>()

const taxData = ref<Tax>({ ...props.tax })
const refForm = ref<VForm>()

const typeOptions = ['Inclusive', 'Exclusive']

// Validation rules
const requiredRule = (val: any) => !!val || 'This field is required'
const rateRule = (val: any) => {
    if (val === null || val === '') return 'Rate is required'
    const num = Number(val)
    if (isNaN(num)) return 'Rate must be a number'
    if (num < 0 || num > 100) return 'Rate must be between 0 and 100'
    return true
}

watch(() => props.isDialogVisible, (val) => {
    if (val) {
        taxData.value = { ...props.tax }
    }
})

const onReset = () => {
    emit('update:isDialogVisible', false)
    refForm.value?.reset()
}

const onSubmit = async () => {
    const { valid } = await refForm.value!.validate()
    if (valid) {
        emit('submit', taxData.value)
    }
}
</script>

<template>
    <VDialog :model-value="props.isDialogVisible" max-width="600" @update:model-value="onReset">
        <DialogCloseBtn @click="onReset" />

        <VCard class="pa-sm-8 pa-5">
            <VCardText>
                <!-- 👉 Title -->
                <div class="text-center mb-6">
                    <h4 class="text-h4 mb-2">
                        {{ props.tax.id ? 'Edit' : 'Add New' }} Tax
                    </h4>
                    <p class="text-body-1">
                        Fill in the details to {{ props.tax.id ? 'update' : 'create' }} a tax rate.
                    </p>
                </div>

                <!-- 👉 Form -->
                <VForm ref="refForm" @submit.prevent="onSubmit">
                    <VRow>
                        <VCol cols="12">
                            <VTextField v-model="taxData.name" label="Tax Name" placeholder="e.g. VAT"
                                :rules="[requiredRule]" />
                        </VCol>

                        <VCol cols="12">
                            <VTextField v-model="taxData.rate" label="Rate (%)" placeholder="e.g. 15" type="number"
                                suffix="%" :rules="[rateRule]" />
                        </VCol>

                        <VCol cols="12">
                            <VSelect v-model="taxData.type" label="Type" :items="typeOptions" :rules="[requiredRule]" />
                        </VCol>

                        <VCol cols="12" class="d-flex justify-center gap-4 mt-4">
                            <VBtn type="submit">
                                Submit
                            </VBtn>

                            <VBtn color="secondary" variant="tonal" @click="onReset">
                                Cancel
                            </VBtn>
                        </VCol>
                    </VRow>
                </VForm>
            </VCardText>
        </VCard>
    </VDialog>
</template>
