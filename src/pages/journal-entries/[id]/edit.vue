<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

definePage({
  meta: {
    layout: 'default',
    title: 'Edit Journal Entry',
    navActiveLink: 'journal-entries',
  },
})

const router = useRouter()
const route = useRoute()
const journalId = route.params.id

const isSubmitting = ref(false)
const loading = ref(true)

interface JournalLine {
  id: number
  account_id: number | null
  description: string
  debit: number | null
  credit: number | null
}

const form = ref({
  journal_id: '',
  date: '',
  reference: '',
  description: '',
  lines: [] as JournalLine[],
})

// Mock Accounts
const accounts = [
  { title: '1000 - Cash', value: 1 },
  { title: '1200 - Accounts Receivable', value: 2 },
  { title: '2000 - Accounts Payable', value: 3 },
  { title: '3000 - Owner\'s Equity', value: 4 },
  { title: '4000 - Sales Revenue', value: 5 },
  { title: '6000 - Rent Expense', value: 6 },
  { title: '6010 - Utilities', value: 7 },
]

const rules = {
  required: (v: any) => !!v || 'Required',
  positiveNumberOrEmpty: (v: any) => !v || v >= 0 || 'Must be positive',
}

onMounted(async () => {
  try {
    loading.value = true

    // Simulate API fetch
    await new Promise(resolve => setTimeout(resolve, 500))

    form.value = {
      journal_id: 'JE-0001',
      date: '2024-03-24',
      reference: 'INV-2024-001',
      description: 'Manual adjustment for end of month closing entries and deferrals.',
      lines: [
        { id: 1, account_id: 1, description: 'Adjustment to cash', debit: 500.00, credit: null },
        { id: 2, account_id: 5, description: 'Reverse revenue', debit: null, credit: 500.00 },
      ],
    }
  }
  catch (error) {
    console.error('Failed to fetch journal entry', error)
  }
  finally {
    loading.value = false
  }
})

// Calculations
const totalDebit = computed(() => {
  return form.value.lines.reduce((sum, line) => {
    const val = Number(line.debit) || 0

    return sum + val
  }, 0)
})

const totalCredit = computed(() => {
  return form.value.lines.reduce((sum, line) => {
    const val = Number(line.credit) || 0

    return sum + val
  }, 0)
})

const isBalanced = computed(() => {
  return totalDebit.value > 0 && Math.abs(totalDebit.value - totalCredit.value) < 0.01
})

const balanceDifference = computed(() => {
  return Math.abs(totalDebit.value - totalCredit.value)
})

// Line Actions
let nextLineId = 100

const addLine = () => {
  form.value.lines.push({
    id: nextLineId++,
    account_id: null,
    description: '',
    debit: null,
    credit: null,
  })
}

const removeLine = (index: number) => {
  form.value.lines.splice(index, 1)
}

const handleDebitInput = (index: number) => {
  if (form.value.lines[index].debit)
    form.value.lines[index].credit = null // Mutually exclusive
}

const handleCreditInput = (index: number) => {
  if (form.value.lines[index].credit)
    form.value.lines[index].debit = null // Mutually exclusive
}

const formRef = ref()

const submitForm = async () => {
  const { valid } = await formRef.value.validate()

  // Validate balance
  if (!isBalanced.value) {
    alert('Journal entry is out of balance. Total debits must equal total credits.')

    return
  }

  if (valid) {
    isSubmitting.value = true
    try {
      // TODO: API Call
      console.log('Update JE:', form.value)
      await new Promise(resolve => setTimeout(resolve, 800))

      router.push(`/journal-entries/${journalId}`)
    }
    catch (error) {
      console.error('Submission error', error)
    }
    finally {
      isSubmitting.value = false
    }
  }
}
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h2 class="text-h4 font-weight-bold mb-1">
          Edit Journal Entry
        </h2>
        <div class="d-flex align-center gap-2">
          <RouterLink
            to="/journal-entries"
            class="text-primary text-decoration-none font-weight-medium"
          >
            Journal Entries
          </RouterLink>
          <span class="text-medium-emphasis">/</span>
          <RouterLink
            :to="`/journal-entries/${journalId}`"
            class="text-primary text-decoration-none font-weight-medium"
          >
            {{ form.journal_id || 'Entry' }}
          </RouterLink>
          <span class="text-medium-emphasis">/</span>
          <span class="text-medium-emphasis">Edit</span>
        </div>
      </div>
      <div class="d-flex gap-3">
        <VBtn
          variant="tonal"
          color="secondary"
          :to="`/journal-entries/${journalId}`"
          :disabled="loading"
        >
          Cancel
        </VBtn>
        <VBtn
          color="primary"
          :loading="isSubmitting"
          :disabled="!isBalanced || loading"
          @click="submitForm"
        >
          Update Entry
        </VBtn>
      </div>
    </div>

    <VRow
      v-if="loading"
      justify="center"
      class="mt-10"
    >
      <VProgressCircular
        indeterminate
        color="primary"
      />
    </VRow>

    <VForm
      v-else
      ref="formRef"
      @submit.prevent="submitForm"
    >
      <VCard class="mb-6">
        <VCardText class="pa-6">
          <VRow>
            <VCol
              cols="12"
              md="4"
            >
              <AppDateTimePicker
                v-model="form.date"
                label="Date"
                :rules="[rules.required]"
                required
                prepend-inner-icon="tabler-calendar"
              />
            </VCol>
            <VCol
              cols="12"
              md="4"
            >
              <VTextField
                v-model="form.reference"
                label="Reference #"
                placeholder="e.g. INV-2024-001"
                prepend-inner-icon="tabler-hash"
              />
            </VCol>
            <VCol cols="12">
              <VTextarea
                v-model="form.description"
                label="Journal Description"
                placeholder="Reason for this manual entry..."
                rows="2"
              />
            </VCol>
          </VRow>
        </VCardText>
      </VCard>

      <VCard class="mb-6">
        <!-- Data Table Header for Form Lines -->
        <VCardTitle class="px-6 pt-6 pb-2 border-b">
          <div class="text-h6">
            Journal Items
          </div>
        </VCardTitle>
        <VCardText class="pa-0">
          <VTable class="text-no-wrap invoice-list-table">
            <thead class="bg-var-theme-surface">
              <tr>
                <th
                  class="text-uppercase text-caption font-weight-bold"
                  style="width: 30%;"
                >
                  Account
                </th>
                <th
                  class="text-uppercase text-caption font-weight-bold"
                  style="width: 35%;"
                >
                  Description
                </th>
                <th
                  class="text-uppercase text-caption font-weight-bold"
                  style="width: 15%;"
                >
                  Debit
                </th>
                <th
                  class="text-uppercase text-caption font-weight-bold"
                  style="width: 15%;"
                >
                  Credit
                </th>
                <th
                  class="text-uppercase text-caption font-weight-bold"
                  style="width: 5%;"
                />
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(line, index) in form.lines"
                :key="line.id"
                style="vertical-align: top;"
              >
                <td class="pa-4">
                  <VSelect
                    v-model="line.account_id"
                    :items="accounts"
                    placeholder="Select Account"
                    :rules="[rules.required]"
                  />
                </td>
                <td class="pa-4">
                  <VTextField
                    v-model="line.description"
                    placeholder="Line description..."
                  />
                </td>
                <td class="pa-4">
                  <VTextField
                    v-model.number="line.debit"
                    type="number"
                    step="0.01"
                    prefix="₱"
                    :rules="[rules.positiveNumberOrEmpty]"
                    @update:model-value="handleDebitInput(index)"
                  />
                </td>
                <td class="pa-4">
                  <VTextField
                    v-model.number="line.credit"
                    type="number"
                    step="0.01"
                    prefix="₱"
                    :rules="[rules.positiveNumberOrEmpty]"
                    @update:model-value="handleCreditInput(index)"
                  />
                </td>
                <td class="pa-4 text-center">
                  <VBtn
                    icon="tabler-trash"
                    variant="text"
                    color="error"
                    size="small"
                    :disabled="form.lines.length <= 2"
                    class="mt-1"
                    @click="removeLine(index)"
                  />
                </td>
              </tr>
            </tbody>
          </VTable>
        </VCardText>

        <VCardText class="d-flex justify-space-between align-center border-t pa-6">
          <div>
            <VBtn
              color="primary"
              variant="tonal"
              prepend-icon="tabler-plus"
              @click="addLine"
            >
              Add Line
            </VBtn>
          </div>

          <div style="width: 350px;">
            <VRow class="mb-2">
              <VCol
                cols="6"
                class="text-right text-subtitle-1 font-weight-medium"
              >
                Total Debit:
              </VCol>
              <VCol
                cols="6"
                class="text-right text-subtitle-1"
              >
                ₱{{ totalDebit.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
              </VCol>
            </VRow>
            <VRow class="mb-2">
              <VCol
                cols="6"
                class="text-right text-subtitle-1 font-weight-medium"
              >
                Total Credit:
              </VCol>
              <VCol
                cols="6"
                class="text-right text-subtitle-1"
              >
                ₱{{ totalCredit.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
              </VCol>
            </VRow>
            <VDivider class="my-3" />
            <VRow>
              <VCol
                cols="6"
                class="text-right text-h6 font-weight-bold d-flex align-center justify-end gap-2"
              >
                <VIcon
                  v-if="isBalanced && totalDebit > 0"
                  icon="tabler-check"
                  color="success"
                  size="24"
                />
                <VIcon
                  v-if="!isBalanced && totalDebit > 0"
                  icon="tabler-alert-triangle"
                  color="error"
                  size="24"
                />
                Balance:
              </VCol>
              <VCol
                cols="6"
                class="text-right text-h6 font-weight-bold"
                :class="isBalanced ? 'text-success' : 'text-error'"
              >
                ₱{{ balanceDifference.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
              </VCol>
            </VRow>
            <div
              v-if="!isBalanced && totalDebit > 0"
              class="text-right text-error text-caption mt-1"
            >
              Debits and Credits must balance to save.
            </div>
          </div>
        </VCardText>
      </VCard>
    </VForm>
  </div>
</template>

<style scoped>
.invoice-list-table th,
.invoice-list-table td {
    padding-top: 1rem !important;
    padding-bottom: 1rem !important;
}
</style>
