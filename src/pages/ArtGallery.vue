<script setup>
import axios from 'axios'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import ArtworkCard from '../components/ArtworkCard.vue'
import { findFallbackArtworkImages } from '../artworkImages.js'

const artworks = ref([])
const iiifUrl = ref('')
const loading = ref(false)
const error = ref('')
const searchInput = ref('')
const searchTerm = ref('')
const page = ref(1)
const totalPages = ref(0)
const fallbackImages = ref(null)
let fallbackLookup

const pageSize = 12
// The search endpoint only lets clients page through the first 10,000 hits.
const maxPages = Math.floor(10000 / pageSize)

async function loadArtworks(requestedPage = 1) {
  if (loading.value) return

  page.value = requestedPage
  loading.value = true
  error.value = ''
  fallbackLookup?.abort()
  fallbackLookup = undefined
  fallbackImages.value = null

  try {
    const { data } = await axios.get('https://api.artic.edu/api/v1/artworks/search', {
      params: {
        params: JSON.stringify({
          page: requestedPage,
          limit: pageSize,
          fields: ['id', 'title', 'artist_title', 'date_display', 'medium_display', 'image_id', 'thumbnail'],
          query: {
            bool: {
              must: searchTerm.value ? [{
                multi_match: {
                  query: searchTerm.value,
                  fields: ['title^2', 'artist_title'],
                  operator: 'and',
                },
              }] : [],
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

    if (!Array.isArray(data?.data) || !data.config?.iiif_url ||
        !Number.isInteger(data.pagination?.total_pages)) {
      throw new Error('Unexpected artwork response')
    }

    artworks.value = data.data
    iiifUrl.value = data.config.iiif_url
    totalPages.value = Math.min(data.pagination.total_pages, maxPages)
  } catch {
    error.value = 'Teoste laadimine ebaõnnestus. Proovi uuesti.'
  } finally {
    loading.value = false
  }
}

async function loadFallbackImages() {
  if (fallbackLookup) return

  const lookup = new AbortController()
  fallbackLookup = lookup
  try {
    const images = await findFallbackArtworkImages(artworks.value.map(artwork => artwork.id), lookup.signal)
    if (!lookup.signal.aborted) fallbackImages.value = images
  } catch {
    if (!lookup.signal.aborted) fallbackImages.value = {}
  }
}

function searchArtworks() {
  if (loading.value) return

  searchTerm.value = searchInput.value.trim()
  totalPages.value = 0
  loadArtworks()
}

onMounted(() => loadArtworks())
onBeforeUnmount(() => fallbackLookup?.abort())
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

    <form class="gallery-search mb-5" role="search" @submit.prevent="searchArtworks">
      <label class="label" for="artwork-search">Otsi teost või kunstnikku</label>
      <div class="field has-addons">
        <div class="control is-expanded">
          <input
            id="artwork-search"
            v-model="searchInput"
            class="input"
            type="search"
            placeholder="Näiteks Monet"
          />
        </div>
        <div class="control">
          <button class="button is-link" type="submit" :disabled="loading">Otsi</button>
        </div>
      </div>
    </form>

    <nav v-if="totalPages > 1" class="buttons mb-4" aria-label="Galerii leheküljed">
      <button
        class="button"
        type="button"
        :disabled="loading || !!error || page <= 1"
        @click="loadArtworks(page - 1)"
      >
        Eelmine
      </button>
      <p class="px-2 mb-2" role="status">Leht {{ page }} / {{ totalPages }}</p>
      <button
        class="button"
        type="button"
        :disabled="loading || !!error || page >= totalPages"
        @click="loadArtworks(page + 1)"
      >
        Järgmine
      </button>
    </nav>

    <p v-if="loading" class="notification is-info is-light" role="status">
      Laadin teoseid…
    </p>
    <div v-else-if="error" class="notification is-danger is-light">
      <p role="alert">{{ error }}</p>
      <button class="button is-danger is-light" type="button" @click="loadArtworks(page)">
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
        <ArtworkCard
          :artwork="artwork"
          :iiif-url="iiifUrl"
          :fallback-image="fallbackImages?.[artwork.id]"
          :looking-for-fallback="fallbackImages === null"
          @image-error="loadFallbackImages"
        />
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

.gallery-search {
  max-width: 32rem;
}
</style>
