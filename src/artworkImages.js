import axios from 'axios'

// These Commons files link to the corresponding museum records in their source credits.
const verifiedCommonsFiles = {
  21023: 'File:Buddha Shakyamuni Seated in Meditation (Dhyanamudra).jpg',
  75644: 'File:Stone of the Five Suns.jpg',
}

// Print Japan identifies this particular impression by the museum's accession no. 1928.1086.
const greatWaveImage = {
  url: 'https://data.printjapan.com/aic/thumbs/aic-85646c4b/effad1f3.webp',
  sourceUrl: 'https://printjapan.com/prints/hokusai-the-great-wave-off-kanagawa-mkhrraae/l/aic-85646c4b',
  sourceName: 'Print Japan',
}

const publicDomainLicenses = new Set(['Public domain', 'CC0', 'PDM'])
const wikimediaHeaders = {
  'Api-User-Agent': 'Learnfront/1.0 (https://github.com/kaarentabor/Learnfront)',
}

export async function findFallbackArtworkImages(artworkIds, signal) {
  const ids = artworkIds.filter(Number.isInteger)
  const images = {}
  const filesById = new Map()
  const missingIds = []

  for (const id of ids) {
    if (id === 89503) {
      images[id] = greatWaveImage
    } else if (verifiedCommonsFiles[id]) {
      filesById.set(id, new Set([verifiedCommonsFiles[id]]))
    } else {
      missingIds.push(id)
    }
  }

  if (missingIds.length) {
    // P4610 matches the museum's artwork ID, including different versions with the same title.
    const values = missingIds.map(id => JSON.stringify(String(id))).join(' ')
    const query = `SELECT ?id ?image WHERE { VALUES ?id { ${values} } ?work wdt:P4610 ?id; wdt:P18 ?image. } ORDER BY ?id ?image`
    const response = await axios.get('https://query.wikidata.org/sparql', {
      params: { query, format: 'json' },
      headers: wikimediaHeaders,
      signal,
      timeout: 5000,
    }).catch(() => null)

    for (const match of response?.data?.results?.bindings ?? []) {
      const id = Number(match.id.value)
      const filePath = match.image.value.split('/Special:FilePath/')[1]
      if (!filePath) continue

      const files = filesById.get(id) ?? new Set()
      if (files.size < 3) {
        files.add('File:' + decodeURIComponent(filePath).replaceAll('_', ' '))
        filesById.set(id, files)
      }
    }
  }

  const files = [...new Set([...filesById.values()].flatMap(titles => [...titles]))]
  if (!files.length || signal.aborted) return images

  const response = await axios.get('https://commons.wikimedia.org/w/api.php', {
    params: {
      action: 'query',
      prop: 'imageinfo',
      iiprop: 'url|extmetadata',
      iiextmetadatafilter: 'LicenseShortName',
      iiurlwidth: 500,
      titles: files.join('|'),
      redirects: 1,
      format: 'json',
      formatversion: 2,
      origin: '*',
    },
    headers: wikimediaHeaders,
    signal,
    timeout: 5000,
  }).catch(() => null)

  const result = response?.data?.query
  const infoByTitle = new Map(result?.pages?.map(file => [file.title, file.imageinfo?.[0]]))
  const aliases = [...(result?.normalized ?? []), ...(result?.redirects ?? [])]
  for (const { from, to } of aliases.reverse()) {
    infoByTitle.set(from, infoByTitle.get(to))
  }

  for (const [id, titles] of filesById) {
    for (const title of titles) {
      const image = infoByTitle.get(title)
      const url = image?.thumburl || image?.url
      if (!url || !image.descriptionurl || !publicDomainLicenses.has(image.extmetadata?.LicenseShortName?.value)) {
        continue
      }

      images[id] = { url, sourceUrl: image.descriptionurl, sourceName: 'Wikimedia Commons' }
      break
    }
  }

  return images
}
