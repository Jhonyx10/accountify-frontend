<script setup lang="ts">
import { ref } from 'vue'

definePage({
  meta: {
    title: 'Contract Types',
  },
})

const loading = ref(false)
const search = ref('')

const contractTypes = ref([
  { id: 1, name: 'Service Agreement', description: 'Standard service level agreement for clients' },
  { id: 2, name: 'Employment Contract', description: 'Full-time or part-time employment contract' },
  { id: 3, name: 'Non-Disclosure Agreement', description: 'Standard NDA for partners and clients' },
  { id: 4, name: 'Vendor Contract', description: 'Agreement for purchasing goods or services' },
])

const headers = [
  { title: 'Type Name', key: 'name', sortable: true, width: '30%' },
  { title: 'Description', key: 'description' },
  { title: 'Actions', key: 'actions', sortable: false, align: 'center' as const, width: '150px' },
]

const openCreateDialog = () => {
  alert('Open Create Contract Type Dialog')
}

const editType = (item: any) => {
  alert(`Edit Contract Type: ${item.name}`)
}

const deleteType = (item: any) => {
  if (confirm(`Are you sure you want to delete ${item.name}?`))
    contractTypes.value = contractTypes.value.filter(c => c.id !== item.id)
}
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Contract Types
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage your legal document templates and types.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        @click="openCreateDialog"
      >
        Add Type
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
        :items="contractTypes"
        :search="search"
        :loading="loading"
        hover
      >
        <template #item.actions="{ item }">
          <IconBtn @click="editType(item)">
            <VIcon icon="tabler-edit" />
          </IconBtn>
          <IconBtn
            color="error"
            @click="deleteType(item)"
          >
            <VIcon icon="tabler-trash" />
          </IconBtn>
        </template>
      </VDataTable>
    </VCard>
  </div>
</template>
