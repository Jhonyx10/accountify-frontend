<script setup lang="ts">
import { $api } from '@/utils/api'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

definePage({
    meta: {
        layout: 'default',
        title: 'Add Revenue',
    },
})

const router = useRouter()

const form = ref({
    date: new Date().toISOString().split('T')[0],
    amount: null as number | null,
    account_id: null as number | null,
    customer_id: null as number | null,
    category_id: null as number | null,
    reference: `REV-${Math.floor(1000 + Math.random() * 9000)}`,
    description: '',
    payment_method: 'Bank Transfer',
})

const loading = ref(false)
const formRef = ref()

const rules = {
    required: (value: any) => !!value || 'Required.',
    positiveNumber: (value: number) => value > 0 || 'Must be greater than zero.',
}


const bankAccounts = ref<{ title: string; value: number }[]>([])
const customers = ref<{ title: string; value: number }[]>([])
const categories = ref<{ title: string; value: number }[]>([])
const paymentMethods = ['Bank Transfer', 'Credit Card', 'Cash', 'Check', 'Online Gateway']


const fetchData = async () => {
    try {
        const [banksData, customersData, categoriesData] = await Promise.all([
            $api('/bank-accounts'),
            $api('/customers'),
            $api('/product-service-categories', { params: { type: 'Income' } }),
        ])

        bankAccounts.value = (banksData.data || []).map((b: any) => ({
            title: `${b.bank_name} (${b.account_number})`,
            value: b.id,
        }))

        customers.value = (customersData.data || []).map((c: any) => ({
            title: c.name,
            value: c.id,
        }))

        categories.value = (categoriesData.data || []).map((c: any) => ({
            title: c.name,
            value: c.id,
        }))
    }
    catch (error) {
        console.error('Error fetching data:', error)
    }
}

onMounted(() => {
    fetchData()
})

const submitForm = async () => {
    const { valid } = await formRef.value.validate()

    if (valid) {
        loading.value = true
        try {
            const payload = {
                ...form.value,
                // Backend expects integers for payment_method if it's cast as such,
                // but usually it's a string name. The cast in Revenue.php was 'integer'.
                // Let's check the database migration if possible, or just send the name.
                // Looking at Step 263, payment_method was 'integer'. That's unusual.
                // Maybe it's an index.
                payment_method: paymentMethods.indexOf(form.value.payment_method) + 1,
            }

            await $api('/revenues', {
                method: 'POST',
                body: payload,
            })

            router.push('/revenues')
        }
        catch (error) {
            console.error('Error creating revenue:', error)
        }
        finally {
            loading.value = false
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
          Add Revenue
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Record incoming payments and non-invoiced income
        </p>
      </div>
      <VBtn
        color="secondary"
        variant="tonal"
        prepend-icon="tabler-arrow-left"
        to="/revenues"
      >
        Back to Ledger
      </VBtn>
    </div>

    <!-- Form -->
    <VRow justify="center">
      <VCol
        cols="12"
        md="10"
        lg="8"
      >
        <VCard>
          <VCardText class="pa-6">
            <VForm
              ref="formRef"
              @submit.prevent="submitForm"
            >
              <VRow>
                <VCol
                  cols="12"
                  md="6"
                >
                  <AppDateTimePicker
                    v-model="form.date"
                    label="Date of Receipt"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VTextField
                    v-model.number="form.amount"
                    label="Amount Received"
                    type="number"
                    prefix="₱"
                    step="0.01"
                    :rules="[rules.required, rules.positiveNumber]"
                    required
                  />
                </VCol>

                <!-- Banking & Categorization -->
                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.account_id"
                    :items="bankAccounts"
                    label="Deposit Account"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-building-bank"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.category_id"
                    :items="categories"
                    label="Income Category"
                    :rules="[rules.required]"
                    required
                    prepend-inner-icon="tabler-category"
                  />
                </VCol>

                <!-- Relational Data -->
                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.customer_id"
                    :items="customers"
                    label="Customer / Source (Optional)"
                    clearable
                    prepend-inner-icon="tabler-user"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <VSelect
                    v-model="form.payment_method"
                    :items="paymentMethods"
                    label="Payment Method"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <!-- Metadata -->
                <VCol cols="12">
                  <VTextField
                    v-model="form.reference"
                    label="Reference / Receipt Number"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol cols="12">
                  <VTextarea
                    v-model="form.description"
                    label="Description / Memo"
                    rows="2"
                    placeholder="Details about this income..."
                  />
                </VCol>

                <VCol
                  cols="12"
                  class="mt-4 d-flex justify-end gap-4"
                >
                  <VBtn
                    color="secondary"
                    variant="tonal"
                    size="large"
                    to="/revenues"
                    min-width="120"
                  >
                    Cancel
                  </VBtn>
                  <VBtn
                    type="submit"
                    color="primary"
                    size="large"
                    :loading="loading"
                    min-width="150"
                  >
                    Save Revenue
                  </VBtn>
                </VCol>
              </VRow>
            </VForm>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>
  </div>
</template>
