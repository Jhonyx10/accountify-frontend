<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { $api } from '@/utils/api'
import { useModulePermission } from '@/plugins/casl/index'
import ConfirmDialog from '@/components/dialogs/ConfirmDialog.vue'

definePage({
  meta: {
    title: 'Payments',
  },
})

const { canManage } = useModulePermission()
interface Payment {
  id: number
  date: string
  amount: number
  account: string
  vendor: string | null
  bill_number: string | null
  category: string
  reference: string
}

const payments = ref<Payment[]>([])
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedCategory = ref<string | null>(null)
const isDeleteDialogVisible = ref(false)
const paymentToDelete = ref<number | null>(null)

const categoryOptions = ['All', 'Operating Expense', 'Cost of Goods', 'Payroll', 'Other']

// Table headers
const headers = [
  { title: 'Date', key: 'date', sortable: true },
  { title: 'Amount', key: 'amount', sortable: true, align: 'end' },
  { title: 'Account', key: 'account', sortable: true },
  { title: 'Vendor', key: 'vendor', sortable: true },
  { title: 'Related Bill', key: 'bill_number', sortable: true },
  { title: 'Category', key: 'category', sortable: true },
  { title: 'Reference', key: 'reference', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

const fetchPayments = async () => {
  try {
    loading.value = true

    const response = await $api('/payments', {
      params: {
        page: page.value,
        per_page: itemsPerPage.value,
        search: search.value,
      },
    })

    // Process data to map relationships
    const data = response.data.map((item: any) => ({
      id: item.id,
      date: item.date,
      amount: item.amount,
      account: item.account ? item.account.bank_name : 'Unknown Account',
      vendor: item.vender ? item.vender.name : null,
      bill_number: item.bill ? `BILL-${String(item.bill.bill_id).padStart(4, '0')}` : null,
      category: item.category_id || 'Other', // Update this based on your category model if needed
      reference: item.reference || `PAY-${item.id}`,
    }))

    payments.value = Object.freeze(data) as Payment[]
    totalItems.value = response.meta.total
  }
  catch (error) {
    console.error('Error fetching payments:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchPayments()
})

const handleSearch = () => {
  page.value = 1
  fetchPayments()
}

const handleDelete = (id: number) => {
  paymentToDelete.value = id
  isDeleteDialogVisible.value = true
}

const confirmDelete = async (confirmed: boolean) => {
  if (confirmed && paymentToDelete.value) {
    try {
      await $api(`/payments/${paymentToDelete.value}`, { method: 'DELETE' })
      fetchPayments()
    }
    catch (error) {
      console.error('Error deleting payment:', error)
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
          Payments
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Track outgoing funds, expenses, and bill settlements
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        to="/payments/create"
        :disabled="!canManage('payments')"
      >
        Record Payment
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
              placeholder="Search reference, vendor or account..."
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
        :items="payments"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchPayments()"
        @update:items-per-page="itemsPerPage = $event; fetchPayments()"
      >
        <template #item.reference="{ item }">
          <RouterLink
            :to="`/payments/${item.id}`"
            class="text-primary font-weight-medium text-decoration-none"
          >
            {{ item.reference }}
          </RouterLink>
        </template>

        <template #item.amount="{ item }">
          <strong class="text-error">-₱{{ item.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 })
          }}</strong>
        </template>

        <template #item.bill_number="{ item }">
          <span v-if="item.bill_number">{{ item.bill_number }}</span>
          <span
            v-else
            class="text-medium-emphasis text-caption font-italic"
          >Direct Pay</span>
        </template>

        <template #item.category="{ item }">
          <VChip
            size="small"
            variant="tonal"
            color="warning"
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
            :to="`/payments/${item.id}`"
          />
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            :to="`/payments/${item.id}/edit`"
            :disabled="!canManage('payments')"
          />
          <VBtn
            icon="tabler-trash"
            variant="text"
            size="small"
            color="error"
            :disabled="!canManage('payments')"
            @click="handleDelete(item.id)"
          />
        </template>
      </VDataTable>
    </VCard>

    <ConfirmDialog
      v-model:is-dialog-visible="isDeleteDialogVisible"
      confirmation-question="Are you sure you want to delete this payment record?"
      @confirm="confirmDelete"
    />
  </div>
</template>
