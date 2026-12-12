<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: { type: String, required: true },
})
const paths = {
  'search': ['M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6Z', 'm15.8 15.8 4.4 4.4'],
  'moon': ['M19.6 14.6A7.8 7.8 0 0 1 9.4 4.4a7.8 7.8 0 1 0 10.2 10.2Z'],
  'sun': ['M12 16.2a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4Z', 'M12 2.8v1.8M12 19.4v1.8M2.8 12h1.8M19.4 12h1.8M5.5 5.5l1.3 1.3M17.2 17.2l1.3 1.3M5.5 18.5l1.3-1.3M17.2 6.8l1.3-1.3'],
  'star': ['m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8Z'],
  'share': ['M14 4.5h5.5V10', 'm19.5 4.5-8.3 8.3', 'M17.5 13.8v4.7a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1h4.7'],
  'sliders': ['M4.5 7.5h9M17.5 7.5h2', 'M4.5 16.5h3M11.5 16.5h8', 'M15.5 9.6a2.1 2.1 0 1 0 0-4.2 2.1 2.1 0 0 0 0 4.2ZM9.5 18.6a2.1 2.1 0 1 0 0-4.2 2.1 2.1 0 0 0 0 4.2Z'],
  'close': ['m6.5 6.5 11 11M17.5 6.5l-11 11'],
  'list': ['M8.5 6.5h11M8.5 12h11M8.5 17.5h7', 'M4.6 6.5h.1M4.6 12h.1M4.6 17.5h.1'],
  'chevron-left': ['m14.5 6-6 6 6 6'],
  'chevron-right': ['m9.5 6 6 6-6 6'],
  'chevron-down': ['m6 9.5 6 6 6-6'],
}
const filled = computed(() => props.name === 'star-filled')
const iconPaths = computed(() => paths[filled.value ? 'star' : props.name] || [])
</script>

<template>
  <svg class="app-icon" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false">
    <path v-for="path in iconPaths" :key="path" :d="path" :fill="filled ? 'currentColor' : 'none'" />
  </svg>
</template>
