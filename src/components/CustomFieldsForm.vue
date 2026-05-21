<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'

const props = defineProps({
  moduleName: {
    type: String,
    required: true,
  },
  modelValue: {
    type: Object,
    default: () => ({}),
  },
})

const emit = defineEmits(['update:modelValue'])

const customFields = ref<any[]>([])
const loading = ref(true)

// Local state for the field values so we can v-model them easily
const values = ref<{ [key: number]: any }>({})

const fetchCustomFields = async () => {
  loading.value = true
  try {
    const res = await $api('/custom-fields', {
      query: { module: props.moduleName },
    })

    customFields.value = res.data || res || []

    // Initialize values based on v-model passed in, or empty
    const initValues: { [key: number]: any } = {}

    customFields.value.forEach(field => {
      initValues[field.id] = props.modelValue[field.id] !== undefined ? props.modelValue[field.id] : null
    })
    values.value = initValues
  }
  catch (err) {
    console.error('Failed to fetch custom fields', err)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCustomFields()
})

watch(
  () => values.value,
  newVal => {
    emit('update:modelValue', newVal)
  },
  { deep: true },
)

// Ensure we react to changes from parent too (e.g. edit mode initialization)
watch(
  () => props.modelValue,
  newVal => {
    Object.keys(newVal).forEach(key => {
      values.value[Number(key)] = newVal[key]
    })
  },
  { deep: true },
)

const getRule = (field: any) => {
  // Add dynamic rules if field configuration supports it in the future
  return []
}
</script>

<template>
  <VCard
    v-if="customFields.length > 0"
    title="Additional Information"
    class="mb-6"
    :loading="loading"
  >
    <VCardText>
      <VRow>
        <VCol
          v-for="field in customFields"
          :key="field.id"
          cols="12"
          md="6"
        >
          <!-- Date Field -->
          <VTextField
            v-if="field.type === 'Date'"
            v-model="values[field.id]"
            :label="field.name"
            type="date"
            :rules="getRule(field)"
          />

          <!-- Number Field -->
          <VTextField
            v-else-if="field.type === 'Number'"
            v-model.number="values[field.id]"
            :label="field.name"
            type="number"
            :rules="getRule(field)"
          />

          <!-- Textarea Field -->
          <VTextarea
            v-else-if="field.type === 'Textarea'"
            v-model="values[field.id]"
            :label="field.name"
            rows="3"
            :rules="getRule(field)"
          />

          <!-- Default Text Field -->
          <VTextField
            v-else
            v-model="values[field.id]"
            :label="field.name"
            :rules="getRule(field)"
          />
        </VCol>
      </VRow>
    </VCardText>
  </VCard>
</template>
