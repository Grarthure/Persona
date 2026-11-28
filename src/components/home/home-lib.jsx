// home-lib.js: sof funksiyalar va hooklar (UI yo'q)
import { useEffect, useRef, useState } from "react"

/** Harakat kamaytirish sozlamasi yoqilganmi? (animatsiyalarni o'chirish uchun) */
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

/** Element ekranga kirganda true bo'ladi. once=true: bir marta ishlaydi va kuzatuvni to'xtatadi. */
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

/** 0 dan target gacha sanaydi. active=false bo'lsa kutadi (masalan, ekranga kirguncha). */
export function useCountUp(target, active, duration = 1200) {
  const reduced = usePrefersReducedMotion()
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!active) return
    if (reduced) return setValue(target)
    let raf
    const start = performance.now()
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration)
      setValue(Math.round(target * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, active, duration, reduced])

  return value
}

/* ---------- Resonance ---------- */

/** Dice koeffitsiyenti: 2·|A∩B| / (|A|+|B|), foizda (0-100) */
export function calcResonance(a, b) {
  if (!a.length || !b.length) return 0
  const setB = new Set(b)
  const shared = a.filter((t) => setB.has(t)).length
  return Math.round((2 * shared * 100) / (a.length + b.length))
}

export function sharedTags(a, b) {
  const setB = new Set(b)
  return a.filter((t) => setB.has(t))
}

export function pickRandom(list, count) {
  return [...list].sort(() => Math.random() - 0.5).slice(0, count)
}

/* ---------- Style yordamchilari ---------- */

/** Banner gradienti: 3 ta [h,s,l] rangdan */
export const bannerGradient = ([a, b, c]) => {
  const hsl = (x) => `hsl(${x[0]} ${x[1]}% ${x[2]}%)`
  return `linear-gradient(115deg, ${hsl(a)}, ${hsl(b)}, ${hsl(c)})`
}
