<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { $api } from '@/utils/api'
import { useSnackbar } from '@/composables/useSnackbar'
import { useModulePermission } from '@/plugins/casl/index'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'

definePage({
  meta: {
    title: 'Budget Planner',
  },
})

const { canManage } = useModulePermission()
interface Budget {
  id: number
  name: string
  period: string
  from: string | null
  to: string | null
  created_at: string
}

const budgets = ref<Budget[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedPeriod = ref<string | null>(null)
const { showSnackbar } = useSnackbar()

// Deletion Dialog
const isDeleteDialogVisible = ref(false)
const budgetToDelete = ref<number | null>(null)

const periods = ['monthly', 'quarterly', 'half-yearly', 'yearly']

const headers = [
  { title: 'Budget Name', key: 'name', sortable: true },
  { title: 'Period', key: 'period', sortable: true },
  { title: 'Year / From', key: 'from', sortable: true },
  { title: 'Created', key: 'created_at', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

// Fetch items
const fetchBudgets = async () => {
  try {
    loading.value = true

    const res = await $api('/budgets', {
      query: {
        per_page: 1000, // Fetch all for frontend filtering
      },
    })

    budgets.value = res.data
    totalItems.value = res.meta.total
  }
  catch (error) {
    console.error('Error fetching budgets:', error)
  }
  finally {
    loading.value = false
  }
}

const filteredBudgets = computed(() => {
  let result = [...budgets.value]

  // Filter by period
  if (selectedPeriod.value && selectedPeriod.value !== 'All')
    result = result.filter(b => b.period === selectedPeriod.value)

  // Search filter
  if (search.value) {
    const q = search.value.toLowerCase()

    result = result.filter(b =>
      b.name.toLowerCase().includes(q)
      || (b.from && b.from.toLowerCase().includes(q)),
    )
  }

  return result
})

onMounted(() => {
  fetchBudgets()
})

const handleDelete = (id: number) => {
  budgetToDelete.value = id
  isDeleteDialogVisible.value = true
}

const confirmDelete = async (confirmed: boolean) => {
  if (confirmed && budgetToDelete.value) {
    try {
      await $api(`/budgets/${budgetToDelete.value}`, { method: 'DELETE' })
      showSnackbar('Budget deleted successfully!', 'success')
      fetchBudgets()
    }
    catch (error) {
      console.error('Error deleting budget:', error)
      showSnackbar('Failed to delete budget. Please try again.', 'error')
    }
    finally {
      budgetToDelete.value = null
    }
  }
}

const getPeriodColor = (period: string) => {
  const map: Record<string, string> = {
    'monthly': 'info',
    'quarterly': 'warning',
    'half-yearly': 'secondary',
    'yearly': 'primary',
  }

  return map[period] || 'secondary'
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Budget Planner
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Plan and forecast income and expenses over various periods.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        to="/budgets/create"
        :disabled="!canManage('budgets')"
      >
        Create Budget
      </VBtn>
    </div>

    <!-- Filters -->
    <VCard class="mb-6">
      <VCardText>
        <VRow>
          <VCol
            cols="12"
            md="6"
          >
            <VTextField
              v-model="search"
              placeholder="Search budget name or year..."
              prepend-inner-icon="tabler-search"
              clearable
            />
          </VCol>
          <VCol
            cols="12"
            md="6"
          >
            <VSelect
              v-model="selectedPeriod"
              :items="['All', ...periods]"
              label="Period"
              placeholder="All Periods"
              clearable
            />
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Data Table -->
    <VCard>
      <VDataTable
        v-model:page="page"
        :headers="headers as any"
        :items="filteredBudgets"
        :loading="loading"
        :items-per-page="itemsPerPage"
      >
        <template #item.name="{ item }">
          <RouterLink
            :to="`/budgets/${item.id}`"
            class="text-medium-emphasis font-weight-medium text-decoration-none"
          >
            {{ item.name }}
          </RouterLink>
        </template>

        <template #item.period="{ item }">
          <VChip
            :color="getPeriodColor(item.period)"
            size="small"
            class="text-capitalize"
            variant="tonal"
          >
            {{ item.period }}
          </VChip>
        </template>

        <template #item.from="{ item }">
          <span class="text-medium-emphasis">
            {{ item.from || '—' }} <span v-if="item.to">to {{ item.to }}</span>
          </span>
        </template>

        <template #item.created_at="{ item }">
          <span class="text-medium-emphasis">{{ new Date(item.created_at).toLocaleDateString() }}</span>
        </template>

        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-eye"
            variant="text"
            size="small"
            color="info"
            :to="`/budgets/${item.id}`"
          />
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :to="`/budgets/${item.id}/edit`"
            :disabled="!canManage('budgets')"
          />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            :disabled="!canManage('budgets')"
            @click="handleDelete(item.id)"
          />
        </template>
      </VDataTable>
    </VCard>

    <!-- Delete Confirmation Dialog -->
    <ConfirmDialog
      v-model:is-dialog-visible="isDeleteDialogVisible"
      confirmation-question="Are you sure you want to delete this budget plan? This action cannot be undone."
      @confirm="confirmDelete"
    />
  </div>
</template>
