<script setup>
import axios from 'axios'
import { onMounted, ref } from 'vue'
import ArtworkCard from '../components/ArtworkCard.vue'

const artworks = ref([])
const iiifUrl = ref('')
const loading = ref(false)
const error = ref('')

async function loadArtworks() {
  if (loading.value) return

  loading.value = true
  error.value = ''

  try {
    const { data } = await axios.get('https://api.artic.edu/api/v1/artworks/search', {
      params: {
        params: JSON.stringify({
          limit: 12,
          fields: ['id', 'title', 'artist_title', 'date_display', 'medium_display', 'image_id', 'thumbnail'],
          query: {
            bool: {
              filter: [
                { term: { is_public_domain: true } },
                { exists: { field: 'image_id' } },
              ],
            },
          },
        }),
      },
      // The museum rejects requests with a localhost referrer.
      adapter: 'fetch',
      fetchOptions: { referrerPolicy: 'no-referrer' },
      timeout: 10000,
    })

    if (!Array.isArray(data?.data) || !data.config?.iiif_url) {
      throw new Error('Unexpected artwork response')
    }

    artworks.value = data.data
    iiifUrl.value = data.config.iiif_url
  } catch {
    error.value = 'Teoste laadimine ebaõnnestus. Proovi uuesti.'
  } finally {
    loading.value = false
  }
}

onMounted(() => loadArtworks())
</script>

<template>
  <section aria-labelledby="gallery-title">
    <header class="gallery-heading mb-5">
      <p class="mb-2">
        <a href="https://www.artic.edu/collection" lang="en">Art Institute of Chicago</a>
      </p>
      <h1 id="gallery-title" class="title mb-2">Kunstigalerii</h1>
      <p>Avasta Chicago Kunstiinstituudi vabakasutuses teoseid.</p>
    </header>

    <p v-if="loading" class="notification is-info is-light" role="status">
      Laadin teoseid…
    </p>
    <div v-else-if="error" class="notification is-danger is-light">
      <p role="alert">{{ error }}</p>
      <button class="button is-danger is-light" type="button" @click="loadArtworks">
        Proovi uuesti
      </button>
    </div>
    <p v-else-if="!artworks.length" class="notification is-light" role="status">
      Ühtegi teost ei leitud.
    </p>
    <div v-else class="columns is-multiline">
      <div
        v-for="artwork in artworks"
        :key="artwork.id"
        class="column is-half-tablet is-one-third-desktop"
      >
        <ArtworkCard :artwork="artwork" :iiif-url="iiifUrl" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.gallery-heading {
  padding: 1.5rem 0;
  border-block-end: 1px solid var(--bulma-border);
}

.gallery-heading h1 {
  font-family: Georgia, serif;
  font-size: clamp(2.5rem, 6vw, 4rem);
  font-weight: 400;
  letter-spacing: -0.035em;
}

</style>
