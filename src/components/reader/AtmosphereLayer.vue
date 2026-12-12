<script setup>
import { computed } from 'vue'

const props = defineProps({
  mood: { type: String, default: 'still' },
  enabled: { type: Boolean, default: true },
})
const kind = computed(() => props.mood || 'still')
const particles = computed(() => {
  const count = { moon: 8, wind: 9, rain: 16, snow: 19, thunder: 13 }[kind.value] || 0
  return Array.from({ length: count }, (_, index) => {
    const duration = kind.value === 'rain' || kind.value === 'thunder' ? 8 + (index % 4) : kind.value === 'snow' ? 13 + (index % 9) : 16 + (index % 12)
    return {
      id: index,
      left: `${(index * 37 + 7) % 100}%`,
      top: kind.value === 'wind' || kind.value === 'moon' ? `${12 + (index * 17) % 78}%` : '-30px',
      delay: `${-duration * ((index * 23 + 13) % 100) / 100}s`,
      duration: `${duration}s`,
      size: `${kind.value === 'snow' ? 2 + (index % 3) : kind.value === 'wind' ? 13 + (index % 13) : 2 + (index % 2)}px`,
    }
  })
})
</script>

<template>
  <div v-if="enabled" class="atmosphere" :class="[`atmosphere-${kind}`]" aria-hidden="true">
    <span class="atmosphere-wash" />
    <i v-for="particle in particles" :key="particle.id" class="atmosphere-particle" :class="`particle-${kind}`" :style="{ 'left': particle.left, 'top': particle.top, 'animationDelay': particle.delay, 'animationDuration': particle.duration, '--particle-size': particle.size }" />
    <span v-if="kind === 'thunder'" class="thunder-glow" />
    <span v-if="kind === 'moon'" class="moon-orb" />
  </div>
</template>
