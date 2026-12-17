<script setup lang="ts">
import { ref, watch } from 'vue'

export type ExportSegment =
  | 'aceptaron'
  | 'llamados_no_aceptaron'
  | 'llamados'
  | 'no_llamados'
  | 'devolvieron'

export interface ExportOptions {
  segments: ExportSegment[]
  convenio: string
}

const props = defineProps<{
  modelValue: boolean
  isExporting: boolean
  convenios: string[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'confirm', options: ExportOptions): void
}>()

const SEGMENT_OPTIONS: { value: ExportSegment; label: string; hint: string }[] = [
  { value: 'aceptaron', label: 'Aceptaron', hint: 'Clientes que aceptaron la propuesta' },
  { value: 'llamados_no_aceptaron', label: 'Llamados que no aceptaron', hint: 'Se les llamó pero no aceptaron' },
  { value: 'llamados', label: 'Llamados', hint: 'Todos a los que ya se les llamó' },
  { value: 'no_llamados', label: 'No llamados', hint: 'Aún no se les ha llamado' },
  { value: 'devolvieron', label: 'Devolvieron la llamada', hint: 'Llamaron de vuelta al número de Twilio' }
]

const selected = ref<ExportSegment[]>([])
const convenio = ref('')

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      selected.value = []
      convenio.value = ''
    }
  }
)

function close() {
  if (!props.isExporting) emit('update:modelValue', false)
}

function handleConfirm() {
  emit('confirm', { segments: [...selected.value], convenio: convenio.value })
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
      @click.self="close"
    >
      <div class="w-full max-w-md bg-brand-card border border-brand-border rounded-2xl p-6 shadow-2xl">
        <div class="flex items-center gap-3 mb-4">
          <div class="h-10 w-10 rounded-xl bg-brand-primary/15 flex items-center justify-center text-brand-primary shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3M6 20h12a2 2 0 002-2V8l-6-6H6a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 class="text-base font-bold text-brand-text">Exportar a Excel</h2>
        </div>

        <p class="text-sm text-brand-muted mb-3">
          ¿A quiénes quieres incluir en el archivo? Puedes marcar varias opciones.
        </p>

        <div class="space-y-2 mb-5">
          <label
            v-for="opt in SEGMENT_OPTIONS"
            :key="opt.value"
            class="group flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer select-none transition-all duration-200"
            :class="selected.includes(opt.value)
              ? 'border-brand-primary bg-brand-primary/5 shadow-[0_6px_20px_-12px_var(--primary)]'
              : 'border-brand-border bg-brand-card hover:border-brand-primary/40'"
          >
            <!-- Input nativo oculto: mantiene teclado y accesibilidad -->
            <input
              v-model="selected"
              type="checkbox"
              :value="opt.value"
              class="peer sr-only"
            />

            <!-- Casilla personalizada -->
            <span
              class="grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-primary/40 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-brand-card"
              :class="selected.includes(opt.value)
                ? 'border-brand-primary bg-brand-primary'
                : 'border-brand-border bg-brand-card group-hover:border-brand-primary/60'"
            >
              <svg
                class="h-3 w-3 text-white transition-transform duration-200"
                :class="selected.includes(opt.value) ? 'scale-100' : 'scale-0'"
                viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
              >
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>

            <span class="min-w-0">
              <span
                class="block text-sm font-medium transition-colors"
                :class="selected.includes(opt.value) ? 'text-brand-primary' : 'text-brand-text'"
              >{{ opt.label }}</span>
              <span class="block text-xs text-brand-muted">{{ opt.hint }}</span>
            </span>
          </label>
        </div>

        <label class="block text-xs font-semibold text-brand-muted mb-1">Convenio</label>
        <select
          v-model="convenio"
          class="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-2.5 text-sm text-brand-text focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 transition-colors mb-3"
        >
          <option value="">Todos los convenios</option>
          <option v-for="c in convenios" :key="c" :value="c">{{ c }}</option>
        </select>

        <p class="text-xs text-brand-muted mb-5">
          <template v-if="selected.length === 0">
            No marcaste ninguna opción: se exportarán <span class="text-brand-text">todos</span> los clientes.
          </template>
          <template v-else>
            Se exportarán los clientes que cumplan <span class="text-brand-text">al menos una</span> de las opciones marcadas.
          </template>
        </p>

        <div class="flex gap-3">
          <button
            type="button"
            @click="close"
            :disabled="isExporting"
            class="flex-1 rounded-xl border border-brand-border text-brand-text text-sm py-2.5 hover:bg-brand-border/30 transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            @click="handleConfirm"
            :disabled="isExporting"
            class="flex-1 rounded-xl bg-brand-primary hover:bg-brand-primary-hover disabled:opacity-40 text-white text-sm font-semibold py-2.5 transition-colors"
          >
            {{ isExporting ? 'Generando...' : 'Descargar Excel' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
