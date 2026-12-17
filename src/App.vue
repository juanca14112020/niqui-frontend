<script setup lang="ts">
import ThemeToggle from './components/ThemeToggle.vue'
</script>

<template>
  <RouterView />

  <!-- Selector de modo estándar / oscuro, visible en todas las pantallas -->
  <div class="fixed bottom-5 right-5 z-40">
    <ThemeToggle />
  </div>
</template>
