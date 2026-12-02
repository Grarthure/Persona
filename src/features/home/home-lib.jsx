"use client"

import { useEffect, useRef, useState } from "react"

/** Detects whether the user prefers reduced motion. */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduced(mq.matches)
    const onChange = (e) => setReduced(e.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  return reduced
}

/** Tracks whether an element is visible in the viewport. */
export function useInView({ once = true, rootMargin = "0px 0px -10% 0px" } = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === "undefined") {
      setInView(true)
      return
    }

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true)
        if (once) io.disconnect()
      } else if (!once) {
        setInView(false)
      }
    }, { rootMargin })

    io.observe(el)
    return () => io.disconnect()
  }, [once, rootMargin])

  return [ref, inView]
}

/* Cover image resolvers */
const cache = new Map()
const memo = (key, load) => {
  if (!cache.has(key)) cache.set(key, load().catch(() => null))
  return cache.get(key)
}
const getJson = (url) => memo(url, () => fetch(url).then((r) => (r.ok ? r.json() : null)))
const enc = encodeURIComponent
const bigArt = (url, size) => url?.replace(/\/\d+x\d+bb\.(jpg|png|webp)$/, `/${size}bb.$1`) ?? null

let jikanQueue = Promise.resolve()
const jikan = (url) => {
  const run = jikanQueue.then(() => getJson(url))
  jikanQueue = run.then(() => new Promise((r) => setTimeout(r, 400)))
  return run
}

const RESOLVERS = {
  movie: async (q) => bigArt((await getJson(`https://itunes.apple.com/search?term=${enc(q)}&media=movie&entity=movie&limit=1`))?.results?.[0]?.artworkUrl100, "600x900"),
  album: async (q) => bigArt((await getJson(`https://itunes.apple.com/search?term=${enc(q)}&entity=album&limit=1`))?.results?.[0]?.artworkUrl100, "600x600"),
  anime: async (q) => (await jikan(`https://api.jikan.moe/v4/anime?q=${enc(q)}&limit=1&sfw=true`))?.data?.[0]?.images?.jpg?.large_image_url ?? null,
  steam: async (appId) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/library_600x900.jpg`,
  keyword: async (q) => `https://picsum.photos/seed/${enc(q)}/640/800`,
}

/** Cache same-origin image files persistently; localStorage is used only for a tiny URL index,
 * never base64 image data (which is synchronous, quota-limited, and can freeze the main thread). */
const IMAGE_CACHE = "persona-interest-images-v1"
const IMAGE_INDEX = "persona-interest-image-index-v1"
const objectUrls = new Map()
const imageJobs = new Map()

async function persistImage(url) {
  if (typeof window === "undefined" || !("caches" in window)) return url
  let parsed
  try {
    parsed = new URL(url, window.location.href)
  } catch {
    return url
  }
  // Avoid CORS failures and do not copy third-party images into site storage.
  if (parsed.origin !== window.location.origin) return url
  if (objectUrls.has(url)) return objectUrls.get(url)
  if (!imageJobs.has(url)) {
    imageJobs.set(url, (async () => {
      try {
        const imageCache = await caches.open(IMAGE_CACHE)
        let response = await imageCache.match(parsed.href)
        if (!response) {
          response = await fetch(parsed.href, { cache: "force-cache" })
          if (!response.ok) return url
          await imageCache.put(parsed.href, response.clone())
          try {
            const index = JSON.parse(localStorage.getItem(IMAGE_INDEX) || "[]")
            if (!index.includes(parsed.href)) {
              index.push(parsed.href)
              localStorage.setItem(IMAGE_INDEX, JSON.stringify(index))
            }
          } catch {
            // Cache Storage remains useful when localStorage is disabled or full.
          }
        }
        const objectUrl = URL.createObjectURL(await response.blob())
        objectUrls.set(url, objectUrl)
        return objectUrl
      } catch {
        return url
      } finally {
        imageJobs.delete(url)
      }
    })())
  }
  return imageJobs.get(url)
}

/** Resolve custom or remote covers, then serve local files from persistent Cache Storage. */
export async function resolveCover(item) {
  let url = item.image || null
  if (!url && item.cover) {
    const key = `${item.cover.source}:${item.cover.q}`
    url = await memo(key, () => (RESOLVERS[item.cover.source]?.(item.cover.q) ?? Promise.resolve(null)))
  }
  return url ? persistImage(url) : null
}

export function useCover(item) {
  const [src, setSrc] = useState(null)

  useEffect(() => {
    let alive = true
    setSrc(null)
    resolveCover(item).then((url) => {
      if (alive && url) setSrc(url)
    })
    return () => {
      alive = false
    }
  }, [item])

  return src
}

/** Creates a banner gradient from three HSL colors. */
export const bannerGradient = ([a, b, c]) => {
  const hsl = (x) => `hsl(${x[0]} ${x[1]}% ${x[2]}%)`
  return `linear-gradient(115deg, ${hsl(a)}, ${hsl(b)}, ${hsl(c)})`
}
