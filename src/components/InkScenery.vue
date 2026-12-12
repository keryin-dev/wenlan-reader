<script setup>
import { computed } from 'vue'

const props = defineProps({
  scene: { type: String, default: 'still' },
  weather: { type: Boolean, default: true },
  mode: { type: String, default: 'flow' },
})

const effects = { still: 'stream', snow: 'snow', wind: 'leaves', rain: 'drizzle', moon: 'moon', thunder: 'storm' }
const particleCounts = { stream: 9, snow: 40, leaves: 14, drizzle: 46, moon: 14, storm: 64 }
const durations = { stream: [9, 15], snow: [16, 30], leaves: [18, 30], drizzle: [2.4, 3.8], moon: [3, 6], storm: [1.3, 2.1] }
const leafKinds = ['leaf-oval', 'leaf-willow', 'leaf-maple']
const snowLayers = [
  { share: 0.5, kind: 'flake-soft', duration: [22, 34] },
  { share: 0.9, kind: 'flake-crystal', duration: [15, 24] },
  { share: 1, kind: 'flake-near', duration: [10, 15] },
]
const sceneName = computed(() => Object.hasOwn(effects, props.scene) ? props.scene : 'still')
const effect = computed(() => effects[sceneName.value])

function noise(index, salt) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453
  return value - Math.floor(value)
}
function between(index, salt, min, max) {
  return min + noise(index, salt) * (max - min)
}
const particles = computed(() => Array.from({ length: particleCounts[effect.value] }, (_, index) => {
  const layer = effect.value === 'snow' ? snowLayers.find(item => noise(index, 8) < item.share) : null
  const leafKind = effect.value === 'leaves' ? `${leafKinds[Math.floor(noise(index, 12) * leafKinds.length)]}${noise(index, 13) < 0.18 ? ' leaf-near' : ''}` : null
  const [shortest, longest] = layer?.duration || durations[effect.value]
  const duration = between(index, 1, shortest, longest)
  return {
    id: index,
    kind: layer?.kind || leafKind,
    style: {
      '--x': `${between(index, 2, 0, 100).toFixed(2)}%`,
      '--y': `${between(index, 3, 0, 100).toFixed(2)}%`,
      '--size': noise(index, 4).toFixed(3),
      '--duration': `${duration.toFixed(2)}s`,
      '--delay': `${(-duration * noise(index, 5)).toFixed(2)}s`,
      '--sway': `${between(index, 6, 8, 34).toFixed(1)}px`,
      '--spin': `${between(index, 7, 3, 7).toFixed(2)}s`,
      '--drift': `${between(index, 9, -3, 9).toFixed(1)}cqw`,
      '--turn': `${(between(index, 10, 60, 200) * (noise(index, 11) < 0.5 ? -1 : 1)).toFixed(0)}deg`,
    },
  }
}))
</script>

<template>
  <div v-if="mode !== 'off'" class="ink-scenery" :class="`ink-scenery-${mode}`" aria-hidden="true">
    <Transition name="scene">
      <div :key="sceneName" class="ink-scene" :class="`scene-${sceneName}`">
        <div class="ink-pan">
          <span class="ink-painting" />
        </div>
        <span class="ink-mist ink-mist-high" />
        <span class="ink-mist ink-mist-middle" />
        <span class="ink-mist ink-mist-low" />
        <div v-if="weather" class="ink-weather" :class="`weather-${effect}`">
          <template v-if="effect === 'moon'">
            <span class="moon-disc" />
            <span v-for="cloud in 3" :key="`cloud-${cloud}`" class="moon-cloud" />
          </template>
          <template v-else-if="effect === 'storm'">
            <span class="storm-cloud" />
            <span class="storm-flash" />
          </template>
          <template v-else-if="effect === 'drizzle'">
            <span v-for="ripple in 6" :key="`ripple-${ripple}`" class="rain-ripple" />
          </template>
          <template v-else-if="effect === 'stream'">
            <span class="ink-birds">
              <svg v-for="bird in 3" :key="`bird-${bird}`" class="ink-bird" viewBox="0 0 20 8"><path d="M1 6.2C4 2.4 7 2.2 10 5.6c3-3.4 6-3.2 9 .6" /></svg>
            </span>
          </template>
          <i v-for="particle in particles" :key="particle.id" class="weather-particle" :class="particle.kind" :style="particle.style"><b /></i>
        </div>
      </div>
    </Transition>
  </div>
</template>
