import { ref } from 'vue'

const isVisible = ref(false)
const message = ref('')
const color = ref('success')

let snackbarTimer: ReturnType<typeof setTimeout> | null = null

export const useSnackbar = () => {
    const showSnackbar = (msg: string, textColor: string = 'success', timeout = 4000) => {
        // Clear any existing timer
        if (snackbarTimer)
            clearTimeout(snackbarTimer)

        message.value = msg
        color.value = textColor
        isVisible.value = true

        // Auto hide after timeout
        snackbarTimer = setTimeout(() => {
            isVisible.value = false
            snackbarTimer = null
        }, timeout)
    }

    return { isVisible, message, color, showSnackbar }
}
