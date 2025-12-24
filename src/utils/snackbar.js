import { ref } from 'vue'

const snackbar = ref({
  show: false,
  message: '',
  color: 'success'
})

export function useSnackbar() {
  const show = (message, color = 'success') => {
    snackbar.value = {
      show: true,
      message,
      color
    }
  }

  const success = (message) => show(message, 'success')
  const error = (message) => show(message, 'error')
  const warning = (message) => show(message, 'warning')
  const info = (message) => show(message, 'info')

  return {
    snackbar,
    show,
    success,
    error,
    warning,
    info
  }
}

