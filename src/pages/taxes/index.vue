<script setup lang="ts">
import { ref } from 'vue'

definePage({
  meta: {
    title: 'Taxes',
  },
})

const loading = ref(false)
const search = ref('')

const taxes = ref([
  { id: 1, name: 'VAT', rate: 12, type: 'Inclusive' },
  { id: 2, name: 'Sales Tax', rate: 8, type: 'Exclusive' },
])

const headers = [
  { title: 'Tax Name', key: 'name', sortable: true },
  { title: 'Rate (%)', key: 'rate', sortable: true },
  { title: 'Type', key: 'type', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false, align: 'center' as const },
]

const openCreateDialog = () => {
  alert('Open Create Tax Dialog')
}

const editTax = (item: any) => {
  alert(`Edit Tax: ${item.name}`)
}

const deleteTax = (item: any) => {
  if (confirm(`Are you sure you want to delete ${item.name}?`))
    taxes.value = taxes.value.filter(t => t.id !== item.id)
}
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Taxes
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage your system taxes.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        @click="openCreateDialog"
      >
        Add Tax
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
        :items="taxes"
        :search="search"
        :loading="loading"
        hover
      >
        <template #item.rate="{ item }">
          {{ item.rate }}%
        </template>
        <template #item.actions="{ item }">
          <IconBtn @click="editTax(item)">
            <VIcon icon="tabler-edit" />
          </IconBtn>
          <IconBtn
            color="error"
            @click="deleteTax(item)"
          >
            <VIcon icon="tabler-trash" />
          </IconBtn>
        </template>
      </VDataTable>
    </VCard>
  </div>
</template>
