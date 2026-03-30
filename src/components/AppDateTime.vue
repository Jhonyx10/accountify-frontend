<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
    date: string | null | undefined
}>()

const formattedDate = computed(() => {
    if (!props.date) return ''
    const d = new Date(props.date)
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    }).format(d)
})
</script>

<template>
    <span>{{ formattedDate }}</span>
</template>
