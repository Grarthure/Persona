"use client"

import { useEffect, useRef, useState } from "react"

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduced(mq.matches)
    const onChange = (event) => setReduced(event.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])
  return reduced
}

export function useInView({ once = true, rootMargin = "0px 0px -10% 0px" } = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (typeof IntersectionObserver === "undefined") {
      setInView(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true)
        if (once) observer.disconnect()
      } else if (!once) {
        setInView(false)
      }
    }, { rootMargin })
    observer.observe(element)
    return () => observer.disconnect()
  }, [once, rootMargin])
  return [ref, inView]
}

/* Resolve external cover URLs once per page; the browser's HTTP cache stores image bytes. */
const requestCache = new Map()
const memo = (key, load) => {
  if (!requestCache.has(key)) {
    const request = load().catch(() => null)
    requestCache.set(key, request)
    request.catch(() => requestCache.delete(key))
  }
  return requestCache.get(key)
}
const getJson = (url) => memo(url, () => fetch(url).then((response) => response.ok ? response.json() : null))
const encode = encodeURIComponent
const bigArt = (url, size) => url?.replace(/\/\d+x\d+bb\.(jpg|png|webp)$/, `/${size}bb.$1`) ?? null

let animeQueue = Promise.resolve()
const anime = (query) => {
  const run = animeQueue.then(() => getJson(query))
  animeQueue = run.then(() => new Promise((resolve) => setTimeout(resolve, 400)))
  return run
}

const RESOLVERS = {
  movie: async (query) => bigArt((await getJson(`https://itunes.apple.com/search?term=${encode(query)}&media=movie&entity=movie&limit=1`))?.results?.[0]?.artworkUrl100, "600x900"),
  album: async (query) => bigArt((await getJson(`https://itunes.apple.com/search?term=${encode(query)}&entity=album&limit=1`))?.results?.[0]?.artworkUrl100, "600x600"),
  anime: async (query) => (await anime(`https://api.jikan.moe/v4/anime?q=${encode(query)}&limit=1&sfw=true`))?.data?.[0]?.images?.jpg?.large_image_url ?? null,
  steam: async (appId) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/library_600x900.jpg`,
  keyword: async (query) => `https://picsum.photos/seed/${encode(query)}/640/800`,
}

export function resolveCover(item) {
  if (item.image) return Promise.resolve(item.image)
  if (!item.cover) return Promise.resolve(null)
  const key = `${item.cover.source}:${item.cover.q}`
  return memo(key, () => RESOLVERS[item.cover.source]?.(item.cover.q) ?? Promise.resolve(null))
}

export function useCover(item) {
  const [src, setSrc] = useState(item.image || null)
  useEffect(() => {
    let mounted = true
    resolveCover(item).then((url) => {
      if (mounted) setSrc(url)
    })
    return () => { mounted = false }
  }, [item])
  return src
}

export const bannerGradient = ([first, second, third]) => {
  const hsl = ([hue, saturation, lightness]) => `hsl(${hue} ${saturation}% ${lightness}%)`
  return `linear-gradient(115deg, ${hsl(first)}, ${hsl(second)}, ${hsl(third)})`
}
