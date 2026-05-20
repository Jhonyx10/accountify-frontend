<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { $api } from '@/utils/api'
import { useModulePermission } from '@/composables/useModulePermission'

definePage({
  meta: {
    layout: 'default',
    title: 'View Journal Entry',
    navActiveLink: 'journal-entries',
  },
})

const { canManage } = useModulePermission('journal entry')
const router = useRouter()
const route = useRoute()
const journalId = route.params.id

interface JournalLine {
  id: number
  account: string
  description: string
  debit: number | null
  credit: number | null
}

const loading = ref(true)

const entry = ref<any>(null)

const totalDebit = ref(0)
const totalCredit = ref(0)

onMounted(async () => {
  try {
    loading.value = true

    const response: any = await $api(`/journal-entries/${journalId}`)

    entry.value = response.data || response
    if (entry.value && entry.value.items) {
      totalDebit.value = entry.value.items.reduce((sum: number, line: any) => sum + (Number(line.debit) || 0), 0)
      totalCredit.value = entry.value.items.reduce((sum: number, line: any) => sum + (Number(line.credit) || 0), 0)
    }
  }
  catch (e) {
    console.error('Error fetching journal entry:', e)
  }
  finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <div class="d-flex justify-space-between align-end mb-6">
      <div v-if="entry">
        <h2 class="text-h4 font-weight-bold mb-1">
          Journal Entry: {{ entry.journal_id }}
        </h2>
        <div class="d-flex gap-2 align-center">
          <RouterLink
            to="/journal-entries"
            class="text-primary text-decoration-none font-weight-medium"
          >
            Journal Entries
          </RouterLink>
          <span class="text-medium-emphasis">/</span>
          <span class="text-medium-emphasis">{{ entry.journal_id }}</span>
        </div>
      </div>

      <div class="d-flex gap-4">
        <VBtn
          variant="tonal"
          color="secondary"
          prepend-icon="tabler-arrow-left"
          to="/journal-entries"
        >
          Back to List
        </VBtn>
        <VBtn
          v-if="canManage"
          color="warning"
          prepend-icon="tabler-edit"
          :to="`/journal-entries/${journalId}/edit`"
        >
          Edit Entry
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

    <template v-else>
      <!-- Header Information -->
      <VCard class="mb-6">
        <VCardText class="pa-6">
          <VRow>
            <VCol
              cols="12"
              md="3"
            >
              <div class="text-caption text-medium-emphasis mb-1">
                Date
              </div>
              <div class="text-body-1 font-weight-medium">
                {{ entry.date }}
              </div>
            </VCol>
            <VCol
              cols="12"
              md="3"
            >
              <div class="text-caption text-medium-emphasis mb-1">
                Reference #
              </div>
              <div class="text-body-1 font-weight-medium">
                {{ entry.reference || '—' }}
              </div>
            </VCol>
            <VCol
              cols="12"
              md="2"
            >
              <div class="text-caption text-medium-emphasis mb-1">
                Status
              </div>
              <VChip
                variant="tonal"
                color="success"
                size="small"
              >
                Posted
              </VChip>
            </VCol>
            <VCol
              cols="12"
              md="4"
            >
              <div class="text-caption text-medium-emphasis mb-1">
                Journal Description
              </div>
              <div class="text-body-1">
                {{ entry.description || '—' }}
              </div>
            </VCol>
          </VRow>
        </VCardText>
      </VCard>

      <!-- Ledger Lines -->
      <VCard class="mb-6">
        <VCardTitle class="px-6 pt-6 pb-2 border-b">
          <div class="text-h6">
            Journal Items
          </div>
        </VCardTitle>
        <VCardText class="pa-0">
          <VTable class="text-no-wrap">
            <thead class="bg-var-theme-surface">
              <tr>
                <th
                  class="text-uppercase text-caption font-weight-bold"
                  style="width: 35%;"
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
                  class="text-uppercase text-caption font-weight-bold text-right"
                  style="width: 15%;"
                >
                  Debit
                </th>
                <th
                  class="text-uppercase text-caption font-weight-bold text-right"
                  style="width: 15%;"
                >
                  Credit
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="line in entry.items"
                :key="line.id"
              >
                <td class="py-3 px-4 font-weight-medium">
                  {{ line.chart_of_account ? (`${line.chart_of_account.code} - ${line.chart_of_account.name}`)
                    : 'Unknown' }}
                </td>
                <td class="py-3 px-4 text-medium-emphasis">
                  {{ line.description || '—' }}
                </td>
                <td class="py-3 px-4 text-right">
                  <span v-if="Number(line.debit) > 0">₱{{ Number(line.debit).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</span>
                  <span
                    v-else
                    class="text-medium-emphasis"
                  >—</span>
                </td>
                <td class="py-3 px-4 text-right">
                  <span v-if="Number(line.credit) > 0">₱{{ Number(line.credit).toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}</span>
                  <span
                    v-else
                    class="text-medium-emphasis"
                  >—</span>
                </td>
              </tr>
            </tbody>
            <tfoot class="bg-var-theme-surface">
              <tr>
                <td
                  colspan="2"
                  class="text-right py-4 px-4 font-weight-bold text-uppercase"
                >
                  Totals
                </td>
                <td class="text-right py-4 px-4 font-weight-bold">
                  ₱{{ totalDebit.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                </td>
                <td class="text-right py-4 px-4 font-weight-bold">
                  ₱{{ totalCredit.toLocaleString('en-PH', { minimumFractionDigits: 2 }) }}
                </td>
              </tr>
            </tfoot>
          </VTable>
        </VCardText>
      </VCard>
    </template>
  </div>
</template>
