<script setup lang="ts">
import { onMounted, ref } from 'vue'

definePage({
  meta: {
    title: 'Revenues',
  },
})

interface Revenue {
  id: number
  date: string
  amount: number
  account: string
  customer: string
  category: string
  reference: string
}

const revenues = ref<Revenue[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedCategory = ref<string | null>(null)

const categoryOptions = ['All', 'Sales', 'Consulting', 'Subscription', 'Other']

// Table headers
const headers = [
  { title: 'Date', key: 'date', sortable: true },
  { title: 'Amount', key: 'amount', sortable: true, align: 'end' },
  { title: 'Account', key: 'account', sortable: true },
  { title: 'Customer', key: 'customer', sortable: true },
  { title: 'Category', key: 'category', sortable: true },
  { title: 'Reference', key: 'reference', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

import { $api } from '@/utils/api'

// Fetch revenues
const fetchRevenues = async () => {
    try {
        loading.value = true

        const response = await $api('/revenues', {
            params: {
                page: page.value,
                per_page: itemsPerPage.value,
                search: search.value || undefined,
                category: selectedCategory.value && selectedCategory.value !== 'All' ? selectedCategory.value : undefined,
            },
        })

        const data = response.data || []

        revenues.value = data.map((r: any) => ({
            id: r.id,
            date: r.date,
            amount: r.amount,
            account: r.account?.bank_name || 'N/A',
            customer: r.customer?.name || 'N/A',
            category: r.category?.name || 'N/A',
            reference: r.reference || '',
        }))

        totalItems.value = response.meta?.total ?? revenues.value.length
    }
    catch (error) {
        console.error('Error fetching revenues:', error)
    }
    finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchRevenues()
})

const handleSearch = () => {
    page.value = 1
    fetchRevenues()
}

const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this revenue record?')) {
        try {
            await $api(`/revenues/${id}`, { method: 'DELETE' })
            fetchRevenues()
        }
        catch (error) {
            console.error('Error deleting revenue:', error)
        }
    }
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Revenues
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Track and manage incoming funds and receipts
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        to="/revenues/create"
      >
        Add Revenue
      </VBtn>
    </div>

    <!-- Filters -->
    <VCard class="mb-6">
      <VCardText>
        <VRow>
          <VCol
            cols="12"
            md="4"
          >
            <VTextField
              v-model="search"
              placeholder="Search reference, customer or account..."
              prepend-inner-icon="tabler-search"
              clearable
              @keyup.enter="handleSearch"
              @click:clear="handleSearch"
            />
          </VCol>
          <VCol
            cols="12"
            md="3"
          >
            <VSelect
              v-model="selectedCategory"
              :items="categoryOptions"
              label="Category"
              placeholder="All Categories"
              clearable
              @update:model-value="handleSearch"
            />
          </VCol>
          <VCol
            cols="12"
            md="2"
          >
            <VBtn
              color="primary"
              block
              class="mt-1"
              @click="handleSearch"
            >
              Search
            </VBtn>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Data Table -->
    <VCard>
      <VDataTable
        :headers="headers as any"
        :items="revenues"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchRevenues()"
        @update:items-per-page="itemsPerPage = $event; fetchRevenues()"
      >
        <template #item.reference="{ item }">
          <RouterLink
            :to="`/revenues/${item.id}`"
            class="text-primary font-weight-medium text-decoration-none"
          >
            {{ item.reference }}
          </RouterLink>
        </template>

        <template #item.amount="{ item }">
          <strong class="text-success">+₱{{ item.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 })
          }}</strong>
        </template>

        <template #item.category="{ item }">
          <VChip
            size="small"
            variant="tonal"
            color="info"
          >
            {{ item.category }}
          </VChip>
        </template>

        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-eye"
            variant="text"
            size="small"
            color="info"
            :to="`/revenues/${item.id}`"
          />
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :to="`/revenues/${item.id}/edit`"
          />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            @click="handleDelete(item.id)"
          />
        </template>
      </VDataTable>
    </VCard>
  </div>
</template>
