<script setup lang="ts">
import { $api } from '@/utils/api'
import { onMounted, ref } from 'vue'

definePage({
  meta: {
    title: 'Chart of Accounts',
  },
})

// Types
interface Account {
  id: number
  code: string
  name: string
  type: number | string
  sub_type: number | string
  parent: number | null
  description: string
  is_enabled: boolean
  balance: number
  account_type?: any
  account_sub_type?: any
  parent_account?: any
}

// State
const accounts = ref<Account[]>([])
const allAccounts = ref<Account[]>([]) // for parent dropdown
const loading = ref(true)
const search = ref('')
const page = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)
const selectedType = ref<number | null>(null)

const accountTypes = ref<any[]>([])
const typeSubTypes = ref<Record<number, any[]>>({})

// Dialog State
const isDialogVisible = ref(false)
const isEditing = ref(false)
const dialogFormRef = ref()
const loadingSubmit = ref(false)

const defaultForm = {
  id: null as number | null,
  code: '',
  name: '',
  type: null as number | null,
  sub_type: null as number | null,
  parent: null as number | null,
  description: '',
  is_enabled: true,
}

const form = ref({ ...defaultForm })

const headers = [
  { title: 'Code', key: 'code', sortable: true },
  { title: 'Name', key: 'name', sortable: true },
  { title: 'Type', key: 'type', sortable: true },
  { title: 'Sub Type', key: 'sub_type', sortable: true },
  { title: 'Balance', key: 'balance', sortable: true, align: 'end' },
  { title: 'Status', key: 'is_enabled', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
]

const rules = {
  required: (value: any) => !!value || 'Required.',
}

const fetchTypes = async () => {
    try {
        const response: any = await $api('/chart-of-account-types', { params: { per_page: -1 } })
        let data = response.data || response;
        accountTypes.value = data;
        let subTypesMap: any = {};
        data.forEach((t: any) => {
            subTypesMap[t.id] = t.sub_types || [];
        });
        typeSubTypes.value = subTypesMap;
    } catch(e) {
        console.error('Error fetching types:', e)
    }
}

const fetchAllAccounts = async () => {
    try {
        const response: any = await $api('/chart-of-accounts', { params: { per_page: -1 } })
        allAccounts.value = response.data || response;
    } catch(e) {}
}

const fetchAccounts = async () => {
  try {
    loading.value = true

    const params: any = {
        page: page.value,
        per_page: itemsPerPage.value,
        search: search.value,
    }
    
    if (selectedType.value) {
        params.type = selectedType.value;
    }

    const response: any = await $api('/chart-of-accounts', { params })

    let data = response.data || response;
    accounts.value = data
    totalItems.value = response.meta ? response.meta.total : data.length
  }
  catch (error) {
    console.error('Error fetching accounts:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchTypes()
  fetchAllAccounts()
  fetchAccounts()
})

const handleSearch = () => {
  page.value = 1
  fetchAccounts()
}

// Dialog Logic
const openDialog = (account?: Account) => {
  if (account) {
    isEditing.value = true
    form.value = {
      id: account.id,
      code: account.code,
      name: account.name,
      type: account.type as number,
      sub_type: account.sub_type as number,
      parent: account.parent,
      description: account.description,
      is_enabled: !!account.is_enabled,
    }
  }
  else {
    isEditing.value = false
    form.value = { ...defaultForm }
  }
  isDialogVisible.value = true
}

const closeDialog = () => {
  isDialogVisible.value = false
  dialogFormRef.value?.resetValidation()
  form.value = { ...defaultForm }
}

const submitForm = async () => {
  const { valid } = await dialogFormRef.value.validate()

  if (valid) {
    loadingSubmit.value = true
    try {
      const payload = {
          ...form.value,
          is_enabled: form.value.is_enabled ? 1 : 0
      };

      if (isEditing.value) {
          await $api(`/chart-of-accounts/${form.value.id}`, { method: 'PUT', body: payload });
      } else {
          await $api('/chart-of-accounts', { method: 'POST', body: payload });
      }

      fetchAccounts()
      fetchAllAccounts()
      closeDialog()
    }
    catch (error) {
      console.error('Error saving account:', error)
    }
    finally {
      loadingSubmit.value = false
    }
  }
}

const handleDelete = async (id: number) => {
  if (confirm('Are you sure you want to delete this account? It cannot be deleted if transactions are associated with it.')) {
      try {
        await $api(`/chart-of-accounts/${id}`, { method: 'DELETE' });
        fetchAccounts()
        fetchAllAccounts()
      } catch (e: any) {
          alert(e.response?.data?.message || 'Error deleting account');
      }
  }
}

const getTypeColor = (typeName: string) => {
  if(!typeName) return 'secondary';
  const t = typeName.toLowerCase();
  if (t.includes('asset')) return 'info';
  if (t.includes('liabilit')) return 'warning';
  if (t.includes('equity')) return 'primary';
  if (t.includes('income') || t.includes('revenue')) return 'success';
  if (t.includes('expense') || t.includes('cost')) return 'error';
  return 'secondary';
}

const handleTypeChange = () => {
  form.value.sub_type = null
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Chart of Accounts
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Manage your accounting structure and view balances.
        </p>
      </div>
      <VBtn
        color="primary"
        prepend-icon="tabler-plus"
        @click="openDialog"
      >
        Add Account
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
              placeholder="Search code or name..."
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
              v-model="selectedType"
              :items="accountTypes"
              item-title="name"
              item-value="id"
              label="Account Type"
              placeholder="All Types"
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
        :items="accounts"
        :loading="loading"
        :items-per-page="itemsPerPage"
        :page="page"
        :items-length="totalItems"
        @update:page="page = $event; fetchAccounts()"
        @update:items-per-page="itemsPerPage = $event; fetchAccounts()"
      >
        <template #item.code="{ item }">
          <span class="font-weight-bold">{{ item.code }}</span>
        </template>

        <template #item.name="{ item }">
          <span class="font-weight-medium">
             <span v-if="item.parent_account" class="text-medium-emphasis mr-1">{{ item.parent_account.name }} &raquo;</span>
             {{ item.name }}
          </span>
          <div
            v-if="item.description"
            class="text-caption text-medium-emphasis"
          >
            {{ item.description }}
          </div>
        </template>

        <template #item.type="{ item }">
          <VChip
            :color="getTypeColor(item.account_type?.name)"
            size="small"
            variant="tonal"
          >
            {{ item.account_type?.name || 'Unknown' }}
          </VChip>
        </template>

        <template #item.sub_type="{ item }">
          <span class="text-caption">{{ item.account_sub_type?.name || 'Unknown' }}</span>
        </template>

        <template #item.balance="{ item }">
          <strong>₱{{ item.balance.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</strong>
        </template>

        <template #item.is_enabled="{ item }">
          <VChip
            :color="item.is_enabled ? 'success' : 'secondary'"
            size="small"
          >
            {{ item.is_enabled ? 'Active' : 'Disabled' }}
          </VChip>
        </template>

        <template #item.actions="{ item }">
          <VBtn
            icon="tabler-edit"
            variant="text"
            size="small"
            color="warning"
            @click="openDialog(item)"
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

    <!-- Add/Edit Dialog -->
    <VDialog
      v-model="isDialogVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center pa-4 bg-var-theme-surface border-b">
          <span class="text-h6">{{ isEditing ? 'Edit Account' : 'Add New Account' }}</span>
          <VBtn
            icon="tabler-x"
            variant="text"
            density="comfortable"
            @click="closeDialog"
          />
        </VCardTitle>

        <VCardText class="pt-6">
          <VForm
            ref="dialogFormRef"
            @submit.prevent="submitForm"
          >
            <VRow>
              <VCol
                cols="12"
                md="4"
              >
                <VTextField
                  v-model="form.code"
                  label="Account Code"
                  :rules="[rules.required]"
                  placeholder="e.g. 1000"
                />
              </VCol>
              <VCol
                cols="12"
                md="8"
              >
                <VTextField
                  v-model="form.name"
                  label="Account Name"
                  :rules="[rules.required]"
                  placeholder="e.g. Cash"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VSelect
                  v-model="form.type"
                  :items="accountTypes"
                  item-title="name"
                  item-value="id"
                  label="Account Type"
                  :rules="[rules.required]"
                  @update:model-value="handleTypeChange"
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <VSelect
                  v-model="form.sub_type"
                  :items="form.type ? typeSubTypes[form.type as number] || [] : []"
                  item-title="name"
                  item-value="id"
                  label="Sub Type"
                  :rules="[rules.required]"
                  :disabled="!form.type"
                  placeholder="Select Sub Type"
                />
              </VCol>

              <VCol cols="12">
                <VSelect
                    v-model="form.parent"
                    :items="allAccounts.filter(a => a.id !== form.id)"
                    item-title="name"
                    item-value="id"
                    label="Parent Account"
                    placeholder="Select Parent Account (Optional)"
                    clearable
                >
                    <template #selection="{ item }">
                        <span>{{ item.raw.code }} - {{ item.raw.name }}</span>
                    </template>
                    <template #item="{ props, item }">
                        <VListItem v-bind="props" :title="`${item.raw.code} - ${item.raw.name}`" />
                    </template>
                </VSelect>
              </VCol>

              <VCol cols="12">
                <VTextarea
                  v-model="form.description"
                  label="Description"
                  rows="2"
                  placeholder="Optional details about this account..."
                />
              </VCol>

              <VCol cols="12">
                <VSwitch
                  v-model="form.is_enabled"
                  color="success"
                  :label="form.is_enabled ? 'Account Active' : 'Account Disabled'"
                />
              </VCol>
            </VRow>

            <div class="d-flex justify-end gap-3 mt-6">
              <VBtn
                color="secondary"
                variant="tonal"
                @click="closeDialog"
              >
                Cancel
              </VBtn>
              <VBtn
                type="submit"
                color="primary"
                :loading="loadingSubmit"
              >
                {{ isEditing ? 'Update Account' : 'Create Account' }}
              </VBtn>
            </div>
          </VForm>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>
