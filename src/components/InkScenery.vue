<script setup>
defineProps({
  mode: { type: String, default: 'flow' },
})
</script>

<template>
  <div v-if="mode !== 'off'" class="ink-scenery" :class="`ink-scenery-${mode}`" aria-hidden="true">
    <span class="ink-painting" />
    <span class="ink-mist ink-mist-high" />
    <span class="ink-mist ink-mist-middle" />
    <span class="ink-mist ink-mist-low" />
    <span class="ink-birds">
      <svg v-for="bird in 3" :key="bird" class="ink-bird" viewBox="0 0 20 8"><path d="M1 6.2C4 2.4 7 2.2 10 5.6c3-3.4 6-3.2 9 .6" /></svg>
    </span>
  </div>
</template>
