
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
export function useInView({
  once = true,
  rootMargin = "0px 0px -10% 0px",
} = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (typeof IntersectionObserver === "undefined") {
      setInView(true)
      return
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          if (once) io.disconnect()
        } else if (!once) {
          setInView(false)
        }
      },
      { rootMargin }
    )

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

const getJson = (url) =>
  memo(url, () => fetch(url).then((r) => (r.ok ? r.json() : null)))

const enc = encodeURIComponent

const bigArt = (url, size) =>
  url?.replace(/\/\d+x\d+bb\.(jpg|png|webp)$/, `/${size}bb.$1`) ?? null

// Queue Jikan requests to stay within its rate limit.
let jikanQueue = Promise.resolve()

const jikan = (url) => {
  const run = jikanQueue.then(() => getJson(url))
  jikanQueue = run.then(() => new Promise((r) => setTimeout(r, 400)))
  return run
}

const RESOLVERS = {
  movie: async (q) =>
    bigArt(
      (
        await getJson(
          `https://itunes.apple.com/search?term=${enc(q)}&media=movie&entity=movie&limit=1`
        )
      )?.results?.[0]?.artworkUrl100,
      "600x900"
    ),

  album: async (q) =>
    bigArt(
      (
        await getJson(
          `https://itunes.apple.com/search?term=${enc(q)}&entity=album&limit=1`
        )
      )?.results?.[0]?.artworkUrl100,
      "600x600"
    ),

  anime: async (q) =>
    (
      await jikan(
        `https://api.jikan.moe/v4/anime?q=${enc(q)}&limit=1&sfw=true`
      )
    )?.data?.[0]?.images?.jpg?.large_image_url ?? null,

  steam: async (appId) =>
    `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/library_600x900.jpg`,

  keyword: async (q) =>
    `https://picsum.photos/seed/${enc(q)}/640/800`,
}

// Cache resolved image URLs in localStorage.
const STORE_KEY = "persona-covers-v1"

let store = null

const readStore = () => {
  if (store) return store

  try {
    store = JSON.parse(localStorage.getItem(STORE_KEY) || "{}")
  } catch {
    store = {}
  }

  return store
}

const saveStore = () => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store))
  } catch {}
}

const pending = new Map()

/** Resolves a custom image or fetches a cover using the item's source and query. */
export function resolveCover(item) {
  if (item.image) return Promise.resolve(item.image)
  if (!item.cover) return Promise.resolve(null)

  const key = `${item.cover.source}:${item.cover.q}`
  const hit = readStore()[key]

  if (hit) return Promise.resolve(hit)

  if (!pending.has(key)) {
    pending.set(
      key,
      (RESOLVERS[item.cover.source]?.(item.cover.q) ??
        Promise.resolve(null))
        .catch(() => null)
        .then((url) => {
          if (url) {
            readStore()[key] = url
            saveStore()
          }

          return url
        })
    )
  }

  return pending.get(key)
}

const preloaded = new Set()
/** priorityIndex loads immediately (the visible slide); the rest wait for idle time,
 * so several cards appearing at once don't all fight for bandwidth together. */
export function preloadCovers(items, priorityIndex = -1) {
  const schedule = typeof requestIdleCallback === "function" ? requestIdleCallback : (fn) => setTimeout(fn, 150)

  const load = (item) =>
    resolveCover(item).then((url) => {
      if (!url) return
      const img = new Image()
      img.referrerPolicy = "no-referrer"
      img.src = url
    })

  items.forEach((item, i) => {
    if (i === priorityIndex) load(item)
    else schedule(() => load(item))
  })
}

export function useCover(item) {
  const [src, setSrc] = useState(item.image || null)

  useEffect(() => {
    let alive = true

    resolveCover(item).then((url) => alive && url && setSrc(url))

    return () => {
      alive = false
    }
  }, [item])

  return src
}

/* Styles */

/** Creates a banner gradient from three HSL colors. */
export const bannerGradient = ([a, b, c]) => {
  const hsl = (x) => `hsl(${x[0]} ${x[1]}% ${x[2]}%)`

  return `linear-gradient(115deg, ${hsl(a)}, ${hsl(b)}, ${hsl(c)})`
}
