// home-lib.js: hooklar va yordamchilar (UI yo'q)
import { useEffect, useRef, useState } from "react"

/** Harakat kamaytirish sozlamasi yoqilganmi? (avto-almashishlarni o'chirish uchun) */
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

/** Element ekranda ko'rinyaptimi? once=true: bir marta ishlaydi va kuzatuvni to'xtatadi. */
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

/* ---------- Muqova rasmlarni topish ---------- */

const cache = new Map()
const memo = (key, load) => {
  if (!cache.has(key)) cache.set(key, load().catch(() => null))
  return cache.get(key)
}
const getJson = (url) => memo(url, () => fetch(url).then((r) => (r.ok ? r.json() : null)))
const enc = encodeURIComponent

const bigArt = (url, size) => url?.replace(/\/\d+x\d+bb\.(jpg|png|webp)$/, `/${size}bb.$1`) ?? null

// Jikan sekundiga ~3 so'rovga ruxsat beradi: ketma-ket, oraliq bilan yuboramiz
let jikanQueue = Promise.resolve()
const jikan = (url) => {
  const run = jikanQueue.then(() => getJson(url))
  jikanQueue = run.then(() => new Promise((r) => setTimeout(r, 400)))
  return run
}

const RESOLVERS = {
  movie: async (q) =>
    bigArt((await getJson(`https://itunes.apple.com/search?term=${enc(q)}&media=movie&entity=movie&limit=1`))?.results?.[0]?.artworkUrl100, "600x900"),
  album: async (q) =>
    bigArt((await getJson(`https://itunes.apple.com/search?term=${enc(q)}&entity=album&limit=1`))?.results?.[0]?.artworkUrl100, "600x600"),
  anime: async (q) =>
    (await jikan(`https://api.jikan.moe/v4/anime?q=${enc(q)}&limit=1&sfw=true`))?.data?.[0]?.images?.jpg?.large_image_url ?? null,
  steam: async (appId) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/library_600x900.jpg`,
  keyword: async (q) => `https://picsum.photos/seed/${enc(q)}/640/800`,
}

// Topilgan linklar localStorage'da saqlanadi: sahifa qayta ochilganda API'ga so'rov ketmaydi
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

/** item.image (o'zingizning link) hammadan ustun. Bo'lmasa item.cover = { source, q } bo'yicha qidiradi. */
export function resolveCover(item) {
  if (item.image) return Promise.resolve(item.image)
  if (!item.cover) return Promise.resolve(null)

  const key = `${item.cover.source}:${item.cover.q}`
  const hit = readStore()[key]
  if (hit) return Promise.resolve(hit)

  if (!pending.has(key)) {
    pending.set(
      key,
      (RESOLVERS[item.cover.source]?.(item.cover.q) ?? Promise.resolve(null))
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

/** Berilgan slaydlar rasmini oldindan yuklaydi (bir marta) */
export function preloadCovers(items) {
  items.forEach((item) => {
    resolveCover(item).then((url) => {
      if (!url || preloaded.has(url)) return
      preloaded.add(url)
      const img = new Image()
      img.referrerPolicy = "no-referrer"
      img.decoding = "async"
      img.src = url
    })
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

/* ---------- Style ---------- */

/** Banner gradienti: 3 ta [h,s,l] rangdan */
export const bannerGradient = ([a, b, c]) => {
  const hsl = (x) => `hsl(${x[0]} ${x[1]}% ${x[2]}%)`
  return `linear-gradient(115deg, ${hsl(a)}, ${hsl(b)}, ${hsl(c)})`
}