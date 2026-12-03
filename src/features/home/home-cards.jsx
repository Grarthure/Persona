"use client"

import { memo, useCallback, useEffect, useState } from "react"
import { AnimatePresence, motion, useSpring } from "motion/react"
import { ChevronLeft, ChevronRight, Heart } from "lucide-react"
import { useCover, useInView, usePrefersReducedMotion } from "./home-lib"

const EASE = [0.22, 1, 0.36, 1]
const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? "28%" : "-28%", opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? "-28%" : "28%", opacity: 0 }),
}
const textParent = { hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } } }
const textChild = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: EASE } },
}
const tiltSpring = { stiffness: 180, damping: 24, mass: 0.45 }
const glowSpring = { stiffness: 220, damping: 28, mass: 0.35 }

function Slide({ item }) {
  const src = useCover(item)
  const [failed, setFailed] = useState(false)

  useEffect(() => setFailed(false), [src])

  return (
    <div className="relative h-full w-full overflow-hidden" style={{ backgroundImage: `linear-gradient(160deg, ${item.from}, ${item.to})` }}>
      {src && !failed && (
        <motion.img
          src={src}
          alt={item.title}
          draggable={false}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.65, ease: EASE }}
          className="h-full w-full object-cover"
        />
      )}
      <motion.div
        variants={textParent}
        initial="hidden"
        animate="show"
        className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/45 to-transparent p-4 pt-16 text-white"
      >
        <motion.h4 variants={textChild} className="text-lg font-semibold leading-tight">{item.title}</motion.h4>
        <motion.p variants={textChild} className="text-xs text-white/70">{item.meta}</motion.p>
        <motion.p variants={textChild} className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-white/85">{item.text}</motion.p>
      </motion.div>
    </div>
  )
}

const ctrl = "flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/65"
const pad = (n) => String(n).padStart(2, "0")

export const InterestCard = memo(function InterestCard({ card, index, picks, onToggle }) {
  const { items } = card
  const n = items.length
  const [[active, dir], setSlide] = useState([0, 1])
  const [hover, setHover] = useState(false)
  const [ref, visible] = useInView({ once: false })
  const reduced = usePrefersReducedMotion()
  const duration = 4200 + index * 350
  const playing = visible && !hover && !reduced

  // Motion values update transforms on the compositor; they do not trigger React renders
  // or rebuild the card's gradient on every pointer event.
  const rotateX = useSpring(0, tiltSpring)
  const rotateY = useSpring(0, tiltSpring)
  const glowX = useSpring(-160, glowSpring)
  const glowY = useSpring(-160, glowSpring)

  const paginate = useCallback((d) => setSlide(([i]) => [(i + d + n) % n, d]), [n])
  const goTo = (i) => setSlide(([cur]) => [i, i >= cur ? 1 : -1])
  const current = items[active]
  const picked = picks.includes(current.label)

  const onPointerMove = (event) => {
    if (event.pointerType !== "mouse" || reduced) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const px = event.clientX - bounds.left
    const py = event.clientY - bounds.top
    rotateY.set(((px / bounds.width) - 0.5) * 5)
    rotateX.set(-((py / bounds.height) - 0.5) * 5)
    glowX.set(px - 140)
    glowY.set(py - 140)
  }

  const resetPointer = () => {
    setHover(false)
    rotateX.set(0)
    rotateY.set(0)
    glowX.set(-160)
    glowY.set(-160)
  }

  return (
    <motion.article
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHover(true)
      }}
      onPointerMove={onPointerMove}
      onPointerLeave={resetPointer}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      style={{ rotateX: reduced ? 0 : rotateX, rotateY: reduced ? 0 : rotateY, transformPerspective: 1000, "--card-accent": current.to }}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-brand-violet/20 bg-white p-2 shadow-[0_12px_35px_-28px_var(--card-accent)] transition-[border-color,box-shadow] duration-200 hover:border-brand-violet/35 hover:shadow-[0_18px_42px_-26px_var(--card-accent)] dark:border-white/10 dark:bg-[#0a0828] dark:hover:border-white/20"
    >
      {/* A single pre-painted radial highlight moves via transform, not a per-frame gradient update. */}
      {!reduced && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-10 h-70 w-70 rounded-full opacity-70"
          style={{ x: glowX, y: glowY, background: `radial-gradient(circle, color-mix(in srgb, ${current.to} 30%, transparent) 0%, transparent 70%)` }}
        />
      )}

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
            transition={{ duration: 0.35, ease: EASE }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => Math.abs(info.offset.x) > 50 && paginate(info.offset.x < 0 ? 1 : -1)}
            className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
          >
            <Slide item={current} />
          </motion.div>
        </AnimatePresence>

        <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-5 w-2/5 -translate-x-full -skew-x-12 bg-linear-to-r from-transparent via-white/25 to-transparent opacity-0 transition-[transform,opacity] duration-700 group-hover:translate-x-[350%] group-hover:opacity-100" />

        <div className="absolute inset-x-3 top-2.5 z-10 flex gap-1.5">
          {items.map((item, i) => (
            <button key={item.label} type="button" aria-label={`Show ${item.title}`} aria-current={i === active} onClick={() => goTo(i)} className="h-3 flex-1 cursor-pointer py-1">
              <span className="block h-1 overflow-hidden rounded-full bg-white/35">
                {i < active && <span className="block h-full w-full rounded-full bg-white" />}
                {i === active && (
                  <span
                    key={active}
                    onAnimationEnd={() => playing && paginate(1)}
                    style={{ animationDuration: `${duration}ms`, animationPlayState: playing ? "running" : "paused" }}
                    className="block h-full w-full origin-left animate-[persona-fill_linear_forwards] rounded-full bg-white motion-reduce:animate-none"
                  />
                )}
              </span>
            </button>
          ))}
        </div>

        <span className="pointer-events-none absolute left-3.5 top-8 z-10 text-[11px] font-medium tabular-nums text-white/85">{pad(active + 1)} / {pad(n)}</span>

        <button type="button" aria-pressed={picked} aria-label={picked ? `Remove ${current.title}` : `Add ${current.title}`} onClick={() => onToggle(current.label)} className={`absolute right-2.5 top-7 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white transition-[background-color,transform] duration-150 active:scale-90 ${picked ? "bg-brand-rose" : "bg-black/45 backdrop-blur-sm hover:bg-black/65"}`}>
          <Heart size={16} className={`transition-transform duration-200 ${picked ? "scale-110 fill-current" : ""}`} />
        </button>

        <button type="button" aria-label="Previous" onClick={() => paginate(-1)} className={`${ctrl} absolute left-2.5 top-1/2 z-10 hidden -translate-y-1/2 opacity-0 focus-visible:opacity-100 group-hover:opacity-100 sm:flex`}><ChevronLeft size={16} /></button>
        <button type="button" aria-label="Next" onClick={() => paginate(1)} className={`${ctrl} absolute right-2.5 top-1/2 z-10 hidden -translate-y-1/2 opacity-0 focus-visible:opacity-100 group-hover:opacity-100 sm:flex`}><ChevronRight size={16} /></button>
      </div>

      <div className="relative z-10 flex flex-1 flex-col px-3 pb-3 pt-4">
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-blue dark:text-brand-cyan">
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: current.to, boxShadow: `0 0 8px ${current.to}` }} />
          {card.label}
        </p>
        <h3 className="mt-1.5 text-base font-semibold leading-snug">{card.question}</h3>
        {card.text && <p className="mt-1 text-sm text-muted-foreground">{card.text}</p>}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {items.map((item, i) => {
            const isActive = i === active
            return (
              <button key={item.label} type="button" onClick={() => goTo(i)} className={`relative inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${isActive ? "border-transparent text-white" : "border-brand-violet/25 bg-brand-violet/5 hover:bg-brand-violet/10 dark:border-white/15 dark:bg-white/5"}`}>
                {isActive && <span aria-hidden className="absolute -inset-px rounded-full bg-linear-to-r from-brand-rose via-brand-violet to-brand-blue" />}
                <span className="relative z-10 inline-flex items-center gap-1">{picks.includes(item.label) && <Heart size={10} className="fill-current" />}{item.title}</span>
              </button>
            )
          })}
        </div>
      </div>
    </motion.article>
  )
})
