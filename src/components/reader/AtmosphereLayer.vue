<script setup>
import { computed } from 'vue'

const props = defineProps({
  mood: { type: String, default: 'still' },
  enabled: { type: Boolean, default: true },
})
const kind = computed(() => props.mood || 'still')
const particles = computed(() => Array.from({ length: kind.value === 'snow' ? 20 : 12 }, (_, index) => ({
  id: index,
  left: `${(index * 37) % 100}%`,
  delay: `${(index * 0.43) % 5}s`,
  duration: `${5 + (index % 5)}s`,
  size: `${2 + (index % 3)}px`,
})))
</script>

<template>
  <div v-if="enabled" class="atmosphere" :class="[`atmosphere-${kind}`]" aria-hidden="true">
    <span class="atmosphere-wash" />
    <i v-for="particle in particles" :key="particle.id" class="atmosphere-particle" :style="{ left: particle.left, animationDelay: particle.delay, animationDuration: particle.duration, width: particle.size, height: particle.size }" />
    <span v-if="kind === 'thunder'" class="thunder-glow" />
    <span v-if="kind === 'moon'" class="moon-orb" />
  </div>
</template>
