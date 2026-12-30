<script setup>
import { computed, onUnmounted, shallowRef, useId } from 'vue'

const props = defineProps({
  scene: { type: String, default: 'still' },
  showSunlight: { type: Boolean, default: true },
  weather: { type: Boolean, default: true },
  mode: { type: String, default: 'flow' },
})

const snowCrystalId = `snow-crystal-${useId()}`
const snowBranch = 'M32 28V3M29 6l3 3 3-3M25 9l7 6 7-6M28 11.6V8.5M36 11.6V8.5M26 15l6 6 6-6M29 18h-3M35 18h3'
const effects = { still: 'stream', snow: 'snow', wind: 'leaves', rain: 'drizzle', moon: 'moon', thunder: 'storm' }
const frontEffects = new Set(['snow', 'drizzle', 'storm', 'leaves'])
const particleCounts = { stream: 9, snow: 64, leaves: 14, drizzle: 72, moon: 14, storm: 84 }
const durations = { stream: [9, 15], snow: [16, 30], leaves: [18, 30], drizzle: [2.4, 3.8], moon: [3, 6], storm: [1.3, 2.1] }
const snowLayers = [
  { share: 0.5, kind: 'flake-soft', duration: [22, 34] },
  { share: 0.88, kind: 'flake-crystal', duration: [15, 24] },
  { share: 1, kind: 'flake-near', duration: [10, 15] },
]
const leafKinds = ['leaf-oval', 'leaf-willow', 'leaf-maple']
const flockPlans = [
  { count: 7, top: 15, scale: 1, delay: 0 },
  { count: 5, top: 23, scale: 0.72, delay: -24 },
  { count: 9, top: 13, scale: 0.86, delay: -48 },
]
const lights = { moon: 'moon', still: 'sun' }
const sceneName = computed(() => Object.hasOwn(effects, props.scene) ? props.scene : 'still')
const effect = computed(() => effects[sceneName.value])
const isFront = computed(() => frontEffects.has(effect.value))
const light = computed(() => sceneName.value === 'still' && !props.showSunlight ? '' : lights[sceneName.value] || '')
const hasGeese = computed(() => ['stream', 'leaves'].includes(effect.value))

function noise(index, salt) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453
  return value - Math.floor(value)
}
function between(index, salt, min, max) {
  return min + noise(index, salt) * (max - min)
}
const mobileParticleLimit = 40
const compactQuery = window.matchMedia?.('(max-width: 760px)')
const compact = shallowRef(compactQuery?.matches === true)
function handleCompact(event) {
  compact.value = event.matches
}
compactQuery?.addEventListener('change', handleCompact)
onUnmounted(() => compactQuery?.removeEventListener('change', handleCompact))
const particleCount = computed(() => compact.value ? Math.min(particleCounts[effect.value], mobileParticleLimit) : particleCounts[effect.value])
const particles = computed(() => Array.from({ length: particleCount.value }, (_, index) => {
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
const flocks = flockPlans.map((plan, flock) => ({
  id: flock,
  style: { '--top': `${plan.top}%`, '--goose-scale': plan.scale, '--delay': `${plan.delay}s`, '--rise': `${between(flock, 20, -7, 3).toFixed(1)}cqh` },
  geese: Array.from({ length: plan.count }, (_, index) => {
    const seed = flock * 10 + index
    const rank = Math.ceil(index / 2)
    const side = index === 0 ? 0 : index % 2 ? -1 : 1
    return {
      id: index,
      style: {
        '--gx': (rank * 1.1 + noise(seed, 21) * 0.2).toFixed(2),
        '--gy': (side * rank * 0.36 + (noise(seed, 22) - 0.5) * 0.12).toFixed(2),
        '--flap': `${(-noise(seed, 23) * 1.2).toFixed(2)}s`,
        '--bob': `${(-noise(seed, 24) * 4).toFixed(2)}s`,
      },
    }
  }),
}))
</script>

<template>
  <template v-if="mode !== 'off'">
    <svg v-if="weather" class="weather-definitions" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <g :id="snowCrystalId">
          <path v-for="angle in [0, 60, 120, 180, 240, 300]" :key="angle" :d="snowBranch" :transform="`rotate(${angle} 32 32)`" />
          <path d="M32 27l3.54 1.46L37 32l-1.46 3.54L32 37l-3.54-1.46L27 32l1.46-3.54Z" />
        </g>
      </defs>
    </svg>
    <div class="ink-scenery" :class="`ink-scenery-${mode}`" aria-hidden="true">
      <Transition name="scene">
        <div :key="sceneName" class="ink-scene" :class="`scene-${sceneName}`">
          <div class="ink-pan">
            <span class="ink-painting" />
          </div>
          <span class="ink-mist ink-mist-high" />
          <span class="ink-mist ink-mist-middle" />
          <span class="ink-mist ink-mist-low" />
          <div v-if="weather" class="ink-sky" :class="`weather-${effect}`">
            <template v-if="effect === 'moon'">
              <span class="moon-disc" />
              <span v-for="cloud in 3" :key="`cloud-${cloud}`" class="moon-cloud" />
            </template>
            <template v-else-if="effect === 'storm'">
              <span class="storm-cloud" />
              <span class="storm-flash" />
            </template>
            <template v-if="!isFront">
              <i v-for="particle in particles" :key="particle.id" class="weather-particle" :class="particle.kind" :style="particle.style"><b /></i>
            </template>
          </div>
        </div>
      </Transition>
    </div>
    <div v-if="weather" class="ink-front" :class="`ink-scenery-${mode}`" aria-hidden="true">
      <Transition name="scene">
        <div :key="sceneName" class="ink-weather" :class="[`scene-${sceneName}`, `weather-${effect}`]">
          <div v-if="light" class="light-source" :class="`light-${light}`">
            <template v-if="light === 'sun'">
              <span class="light-rays light-rays-a" />
              <span class="light-rays light-rays-b" />
            </template>
            <template v-if="light === 'moon'">
              <span class="light-halo" />
              <span class="light-spark" />
            </template>
          </div>
          <template v-if="hasGeese">
            <div v-for="flock in flocks" :key="`flock-${flock.id}`" class="goose-flock" :style="flock.style">
              <svg v-for="goose in flock.geese" :key="goose.id" class="goose" viewBox="0 0 40 20" :style="goose.style">
                <path class="goose-body" d="M2.4 10.9c1.2-.9 2.6-1.3 4-1.2l1.3-.7c.6-.3 1.3-.3 2-.1 2 .4 3.9.7 5.9.7 3.4 0 6.8 0 10.1.8l4.4-1.5c-.6.9-1.3 1.7-2 2.4 1 .4 1.9.9 2.7 1.5-1.7-.1-3.4-.2-5-.1-3.7.5-7.5.6-11.1.1-1.8-.3-3.6-.8-5.3-1.1-.9-.2-1.9-.2-2.8-.2-1.2 0-2.5-.2-4.2-.6Z" />
                <g class="goose-wings">
                  <path class="goose-wing-far" d="M18.2 10.1c2.9-2.9 6.6-5.1 11.2-6.5-2.1 1.9-3.7 4.1-4.9 6.8Z" />
                  <path d="M14.5 10.4c1.2-3.7 3.8-7 8.2-9.4-1.2 2.7-2 5.8-2.2 9.2Z" />
                </g>
              </svg>
            </div>
          </template>
          <template v-if="effect === 'drizzle'">
            <span v-for="ripple in 6" :key="`ripple-${ripple}`" class="rain-ripple" />
          </template>
          <template v-if="isFront">
            <i v-for="particle in particles" :key="particle.id" class="weather-particle" :class="particle.kind" :style="particle.style">
              <b>
                <svg v-if="effect === 'snow' && particle.kind !== 'flake-soft'" class="snow-crystal" viewBox="0 0 64 64" focusable="false">
                  <use :href="`#${snowCrystalId}`" class="snow-crystal-edge" />
                  <use :href="`#${snowCrystalId}`" class="snow-crystal-core" />
                </svg>
              </b>
            </i>
          </template>
        </div>
      </Transition>
    </div>
  </template>
</template>
