<script setup lang="ts">
import { ref } from 'vue'

definePage({
  meta: {
    title: 'Units',
  },
})

const loading = ref(false)
const search = ref('')

const units = ref([
  { id: 1, name: 'Kilograms', shorten: 'kg' },
  { id: 2, name: 'Pieces', shorten: 'pcs' },
  { id: 3, name: 'Hours', shorten: 'hr' },
  { id: 4, name: 'Liters', shorten: 'L' },
])

const headers = [
  { title: 'Unit Name', key: 'name', sortable: true },
  { title: 'Short Name', key: 'shorten', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false, align: 'center' as const },
]

const openCreateDialog = () => {
  alert('Open Create Unit Dialog')
}

const editUnit = (item: any) => {
  alert(`Edit Unit: ${item.name}`)
}

const deleteUnit = (item: any) => {
  if (confirm(`Are you sure you want to delete ${item.name}?`))
    units.value = units.value.filter(u => u.id !== item.id)
}
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Units of Measurement
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage measurement units for your products and services.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        @click="openCreateDialog"
      >
        Add Unit
      </VBtn>
    </div>

    <VCard>
      <VCardText class="d-flex align-center justify-end">
        <div style="width: 300px;">
          <VTextField
            v-model="search"
            label="Search"
            variant="outlined"
            hide-details
            prepend-inner-icon="tabler-search"
            density="compact"
          />
        </div>
      </VCardText>

      <VDataTable
        :headers="headers"
        :items="units"
        :search="search"
        :loading="loading"
        hover
      >
        <template #item.shorten="{ item }">
          <VChip
            size="small"
            variant="tonal"
          >
            {{ item.shorten }}
          </VChip>
        </template>
        <template #item.actions="{ item }">
          <IconBtn @click="editUnit(item)">
            <VIcon icon="tabler-edit" />
          </IconBtn>
          <IconBtn
            color="error"
            @click="deleteUnit(item)"
          >
            <VIcon icon="tabler-trash" />
          </IconBtn>
        </template>
      </VDataTable>
    </VCard>
  </div>
</template>
