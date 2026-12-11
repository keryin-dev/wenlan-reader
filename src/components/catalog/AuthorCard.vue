<script setup>
defineProps({
  author: { type: Object, required: true },
  compact: { type: Boolean, default: false },
})
</script>

<template>
  <section class="author-card" :class="[{ compact }]">
    <div class="author-monogram" aria-hidden="true">
      {{ author.name?.slice(0, 1) }}
    </div>
    <div class="author-card-copy">
      <p class="eyebrow">
        AUTHOR / 作者
      </p>
      <h3>{{ author.name }}</h3>
      <p class="author-meta">
        {{ author.country }} · {{ author.era }} · {{ author.years }}
      </p>
      <p class="author-summary">
        {{ author.summary }}
      </p>
    </div>
  </section>
</template>
