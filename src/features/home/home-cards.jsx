"use client"

import { memo, useCallback, useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useSpring } from "motion/react"
import { ChevronLeft, ChevronRight, Heart } from "lucide-react"
import { preloadCovers, useCover, useInView, usePrefersReducedMotion } from "./home-lib"
import Image from "next/image"
const EASE = [0.22, 1, 0.36, 1]

// Direction: 1 enters from the right; -1 enters from the left.
const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? "28%" : "-28%", opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? "-28%" : "28%", opacity: 0 }),
}

// Reveal text items in sequence.
const textParent = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } } }
const textChild = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
}

/** Displays a cover image or gradient with its title and description. */
function Slide({ item }) {
  const src = useCover(item)
  const [failed, setFailed] = useState(false)

  useEffect(() => setFailed(false), [src])

  return (
    <div className="h-full w-full" style={{ backgroundImage: `linear-gradient(160deg, ${item.from}, ${item.to})` }}>
      {src && !failed && (
        // Zoom out the cover as the slide appears.
        <motion.div
          className="relative h-full w-full"
          initial={{ scale: 1.18 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease: EASE }}
        >
          <Image
            src={src}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 100vw, 424px"
            draggable={false}
            onError={() => setFailed(true)}
            className="object-cover"
          />
        </motion.div>
      )}
      <motion.div
        variants={textParent}
        initial="hidden"
        animate="show"
        className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/45 to-transparent p-4 pt-16 text-white"
      >
        <motion.h4 variants={textChild} className="text-lg font-semibold leading-tight">
          {item.title}
        </motion.h4>
        <motion.p variants={textChild} className="text-xs text-white/70">
          {item.meta}
        </motion.p>
        <motion.p variants={textChild} className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-white/85">
          {item.text}
        </motion.p>
      </motion.div>
    </div>
  )
}

const ctrl =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-[background-color,opacity] hover:bg-black/65"

const pad = (n) => String(n).padStart(2, "0")

/**
 * `picks` contains selected items shared with the Friends section.
 * `index` offsets autoplay timing so cards do not advance simultaneously.
 *
 * The progress animation controls autoplay. It pauses on hover or when the card
 * leaves the viewport; when the animation ends, the next slide is shown.
 */
export const InterestCard = memo(function InterestCard({ card, index, picks, onToggle }) {
  const { items } = card
  const n = items.length
  const [[active, dir], setSlide] = useState([0, 1])
  const [hover, setHover] = useState(false)
  const [ref, visible] = useInView({ once: false })
  const reduced = usePrefersReducedMotion()

  // Mouse position controls the glow offset and 3D tilt. Transform-only, so no repaint.
  const spring = { stiffness: 200, damping: 25, mass: 0.5 }
  const gx = useSpring(0, spring)
  const gy = useSpring(0, spring)
  const rx = useSpring(0, spring)
  const ry = useSpring(0, spring)

  const duration = 4200 + index * 350
  const playing = visible && !hover && !reduced

  useEffect(() => {
    if (visible) preloadCovers(items, active)
  }, [visible, items, active])

  const paginate = useCallback((d) => setSlide(([i]) => [(i + d + n) % n, d]), [n])
  const goTo = (i) => setSlide(([cur]) => [i, i >= cur ? 1 : -1])

  const current = items[active]
  const picked = picks.includes(current.label)

  const rectRef = useRef(null)
  const frameRef = useRef(0)

  const onPointerEnter = (e) => {
    rectRef.current = e.currentTarget.getBoundingClientRect() // measured once per hover session
  }
  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse" || reduced) return
    const clientX = e.clientX
    const clientY = e.clientY
    cancelAnimationFrame(frameRef.current)
    frameRef.current = requestAnimationFrame(() => {
      const r = rectRef.current
      if (!r) return
      const px = (clientX - r.left) / r.width
      const py = (clientY - r.top) / r.height
      gx.set((px - 0.5) * r.width)
      gy.set((py - 0.5) * r.height)
      ry.set((px - 0.5) * 7)
      rx.set(-(py - 0.5) * 7)
    })
  }
  const onPointerLeave = () => {
    cancelAnimationFrame(frameRef.current)
    gx.set(0)
    gy.set(0)
    rx.set(0)
    ry.set(0)
  }

  useEffect(() => () => cancelAnimationFrame(frameRef.current), [])

  return (
    <div className="group/card cursor-pointer relative h-full">
      {/* Glow beneath the card. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-8 -bottom-3 h-14 rounded-full opacity-0 blur-xl transition-opacity duration-300 group-hover/card:opacity-30"
        style={{ backgroundColor: current.to }}
      />

      <motion.article
        whileHover={{ y: -2 }}
        transition={{ duration: 0.2 }}
        onPointerEnter={onPointerEnter}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 1200, willChange: 'transform' }}
        className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-brand-violet/15 bg-white dark:border-white/10 dark:bg-[#0a0828]"
      >
        {/* Cursor-following glow: transform only, never repaints. */}
        <motion.div
          aria-hidden
          style={{ x: gx, y: gy, backgroundColor: current.to }}
          className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 blur-3xl transition-opacity duration-300 group-hover/card:opacity-25"
        />

        <div className="relative z-10 flex h-full flex-col p-2">
          <div
            ref={ref}
            role="region"
            aria-roledescription="carousel"
            aria-label={card.label}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            className="group relative aspect-16/11 overflow-hidden rounded-2xl"
          >
            <AnimatePresence initial={false} custom={dir}>
              <motion.div
                key={active}
                custom={dir}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.5, ease: EASE }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                onDragEnd={(_, info) => Math.abs(info.offset.x) > 50 && paginate(info.offset.x < 0 ? 1 : -1)}
                className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
              >
                <Slide item={current} />
              </motion.div>
            </AnimatePresence>

            {/* Hover highlight sweep. */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 z-5 w-2/5 -translate-x-full -skew-x-12 bg-linear-to-r from-transparent via-white/25 to-transparent opacity-0 transition-none group-hover:translate-x-[350%] group-hover:opacity-100 group-hover:transition-[transform,opacity] group-hover:duration-700 group-hover:ease-out"
            />

            {/* Slide progress indicators. */}
            <div className="absolute inset-x-3 top-2.5 z-10 flex gap-1.5">
              {items.map((item, i) => (
                <button
                  key={item.label}
                  type="button"
                  aria-label={`Show ${item.title}`}
                  aria-current={i === active}
                  onClick={() => goTo(i)}
                  className="h-3 flex-1 cursor-pointer py-1"
                >
                  <span className="block h-1 overflow-hidden rounded-full bg-white/35">
                    {i < active && <span className="block h-full w-full rounded-full bg-white" />}
                    {i === active && (
                      <span
                        key={active}
                        onAnimationEnd={() => paginate(1)}
                        style={{ animationDuration: `${duration}ms`, animationPlayState: playing ? "running" : "paused" }}
                        className="block h-full w-full origin-left animate-[persona-fill_linear_forwards] rounded-full bg-white motion-reduce:animate-none"
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>

            <span className="pointer-events-none absolute left-3.5 top-8 z-10 text-[11px] font-medium tabular-nums text-white/85">
              {pad(active + 1)} / {pad(n)}
            </span>

            {/* Favorite button with a scale animation and expanding ring. */}
            <button
              type="button"
              aria-pressed={picked}
              aria-label={picked ? `Remove ${current.title}` : `Add ${current.title}`}
              onClick={() => onToggle(current.label)}
              className={`absolute right-2.5 top-7 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white transition-colors ${picked ? "bg-brand-rose" : "bg-black/45 backdrop-blur-sm hover:bg-black/65"
                }`}
            >
              <AnimatePresence>
                {picked && (
                  <motion.span
                    key="ring"
                    aria-hidden
                    initial={{ scale: 0.7, opacity: 0.9 }}
                    animate={{ scale: 2.1, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="pointer-events-none absolute inset-0 rounded-full border-2 border-brand-rose"
                  />
                )}
              </AnimatePresence>
              <motion.span
                animate={{ scale: picked ? [1, 1.4, 1] : 1 }}
                whileTap={{ scale: 0.8 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="flex"
              >
                <Heart size={16} className={picked ? "fill-current" : ""} />
              </motion.span>
            </button>

            <button type="button" aria-label="Previous" onClick={() => paginate(-1)} className={`${ctrl} absolute left-2.5 top-1/2 z-10 hidden -translate-y-1/2 opacity-0 focus-visible:opacity-100 group-hover:opacity-100 sm:flex`}>
              <ChevronLeft size={16} />
            </button>
            <button type="button" aria-label="Next" onClick={() => paginate(1)} className={`${ctrl} absolute right-2.5 top-1/2 z-10 hidden -translate-y-1/2 opacity-0 focus-visible:opacity-100 group-hover:opacity-100 sm:flex`}>
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-blue dark:text-brand-cyan">
              <span
                className="h-1.5 w-1.5 rounded-full transition-colors duration-500"
                style={{ backgroundColor: current.to, boxShadow: `0 0 10px 2px ${current.to}` }}
              />
              {card.label}
            </p>
            <h3 className="mt-1.5 text-base font-semibold leading-snug">{card.question}</h3>
            {card.text && <p className="mt-1 text-sm text-muted-foreground">{card.text}</p>}

            {/* The active chip uses a sliding gradient. */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {items.map((item, i) => {
                const isActive = i === active
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => goTo(i)}
                    className={`relative inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${isActive
                        ? "border-transparent text-white"
                        : "border-brand-violet/25 bg-brand-violet/5 hover:bg-brand-violet/10 dark:border-white/15 dark:bg-white/5"
                      }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`pill-${card.id}`}
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute -inset-px rounded-full bg-linear-to-r from-brand-rose via-brand-violet to-brand-blue"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1">
                      {picks.includes(item.label) && <Heart size={10} className="fill-current" />}
                      {item.title}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  )
})