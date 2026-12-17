import { ref } from 'vue'

type Theme = 'light' | 'dark'
const STORAGE_KEY = 'leka-theme'
const theme = ref<Theme>(document.documentElement.classList.contains('dark') ? 'dark' : 'light')

function apply(value: Theme) {
  theme.value = value
  document.documentElement.classList.toggle('dark', value === 'dark')
}

// El tema inicial lo aplica el script de index.html antes de pintar (evita parpadeo)
export function useTheme() {
  const toggle = () => {
    const next: Theme = theme.value === 'dark' ? 'light' : 'dark'
    apply(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {}
  }
  return { theme, toggle }
}
