<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  artwork: {
    type: Object,
    required: true,
  },
  iiifUrl: {
    type: String,
    required: true,
  },
  fallbackImage: Object,
  lookingForFallback: Boolean,
})

const emit = defineEmits(['image-error'])
const museumImageFailed = ref(false)
const fallbackImageFailed = ref(false)

const showingFallback = computed(() => museumImageFailed.value && !fallbackImageFailed.value && props.fallbackImage)
const imageUrl = computed(() => {
  if (museumImageFailed.value) return showingFallback.value?.url
  return props.iiifUrl + '/' + props.artwork.image_id + '/full/843,/0/default.jpg'
})

function handleImageError() {
  if (museumImageFailed.value) {
    fallbackImageFailed.value = true
  } else {
    museumImageFailed.value = true
    emit('image-error')
  }
}
</script>

<template>
  <article class="card artwork-card">
    <figure class="image artwork-image m-0">
      <img
        v-if="imageUrl"
        :key="imageUrl"
        :src="imageUrl"
        :alt="artwork.thumbnail?.alt_text || artwork.title"
        loading="lazy"
        @error="handleImageError"
      />
      <figcaption v-else-if="lookingForFallback">Laadin pilti…</figcaption>
      <figcaption v-else class="image-fallback">
        <p class="mb-1 has-text-weight-semibold">Pilt pole saadaval</p>
        <p v-if="artwork.thumbnail?.alt_text" class="is-size-7 mb-0" lang="en">
          {{ artwork.thumbnail.alt_text }}
        </p>
      </figcaption>
    </figure>

    <div class="card-content">
      <h2 class="title is-5 mb-2" lang="en">
        <a
          :href="'https://www.artic.edu/artworks/' + artwork.id"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ artwork.title }}
        </a>
      </h2>
      <p class="mb-1">{{ artwork.artist_title || 'Tundmatu kunstnik' }}</p>
      <p class="has-text-grey is-size-7 mb-0" lang="en">
        {{ [artwork.date_display, artwork.medium_display].filter(Boolean).join(' · ') }}
      </p>
      <p v-if="showingFallback" class="is-size-7 mt-2 mb-0">
        <a :href="showingFallback.sourceUrl" target="_blank" rel="noopener noreferrer">
          Pilt: {{ showingFallback.sourceName }}
        </a>
      </p>
    </div>
  </article>
</template>

<style scoped>
.artwork-card {
  height: 100%;
  overflow: hidden;
  border: 1px solid var(--bulma-border-weak);
  box-shadow: none;
}

.artwork-image {
  display: grid;
  place-items: center;
  aspect-ratio: 4 / 3;
  padding: 1rem;
  background: color-mix(in srgb, var(--bulma-scheme-main), #9b753f 14%);
}

.artwork-image img {
  width: 100%;
  height: 100%;
  min-height: 0;
  object-fit: contain;
}

.image-fallback {
  max-width: 22rem;
  padding: 0.75rem;
  text-align: center;
}

.artwork-card h2 a {
  color: inherit;
  text-decoration: underline;
  text-decoration-color: var(--bulma-border);
  text-underline-offset: 0.18em;
}

.artwork-card h2 a:hover {
  text-decoration-color: currentColor;
}
</style>
