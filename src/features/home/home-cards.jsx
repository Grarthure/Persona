// home-cards.jsx: interest karta.
"use client"

import { memo, useCallback, useEffect, useState } from "react"
import { AnimatePresence, motion, useMotionTemplate, useSpring } from "motion/react"
import { ChevronLeft, ChevronRight, Heart } from "lucide-react"
import { preloadCovers, useCover, useInView, usePrefersReducedMotion } from "./home-lib"

const EASE = [0.22, 1, 0.36, 1]

// dir: 1 = keyingisi (o'ngdan kiradi), -1 = oldingisi (chapdan kiradi)
const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? "28%" : "-28%", opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? "-28%" : "28%", opacity: 0 }),
}

// Matn bir-bir chiqadi
const textParent = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } } }
const textChild = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
}

/** Rasm (yoki gradient) + pastida sarlavha va tavsif */
function Slide({ item }) {
  const src = useCover(item)
  const [failed, setFailed] = useState(false)

  useEffect(() => setFailed(false), [src])

  return (
    <div className="h-full w-full" style={{ backgroundImage: `linear-gradient(160deg, ${item.from}, ${item.to})` }}>
      {src && !failed && (
        // Slayd paydo bo'lganda rasm sekin kichrayadi (zoom-out)
        <motion.div
          className="h-full w-full"
          initial={{ scale: 1.18 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease: EASE }}
        >
          <img
            src={src}
            alt={item.title}
            draggable={false}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover"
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
 * picks: tanlanganlar (butun sahifada umumiy, Friends bo'limi shundan foydalanadi).
 * index: kartalar bir vaqtda almashmasligi uchun avto-almashish tezligini biroz farqlaydi.
 *
 * Avto-almashishni progress chizig'ining CSS animatsiyasi boshqaradi: chiziq to'lgach
 * onAnimationEnd keyingi slaydni ochadi. Hover yoki ekrandan chiqishda animatsiya pauza bo'ladi.
 */
export const InterestCard = memo(function InterestCard({ card, index, picks, onToggle }) {
  const { items } = card
  const n = items.length
  const [[active, dir], setSlide] = useState([0, 1])
  const [hover, setHover] = useState(false)
  const [ref, visible] = useInView({ once: false })
  const reduced = usePrefersReducedMotion()

  // Kursor harakati: yorug'lik (mx, my — foiz) va egilish (rx, ry — gradus)
  const spring = { stiffness: 150, damping: 18 }
  const mx = useSpring(50, spring)
  const my = useSpring(0, spring)
  const rx = useSpring(0, spring)
  const ry = useSpring(0, spring)

  const duration = 4200 + index * 350
  const playing = visible && !hover && !reduced

  useEffect(() => {
    if (visible) preloadCovers(items)
  }, [visible, items])

  const paginate = useCallback((d) => setSlide(([i]) => [(i + d + n) % n, d]), [n])
  const goTo = (i) => setSlide(([cur]) => [i, i >= cur ? 1 : -1])

  const current = items[active]
  const picked = picks.includes(current.label)

  // Fon: tepada yumshoq rang + karta foni + kursorga ergashuvchi yorqin chegara
  const background = useMotionTemplate`
    radial-gradient(120% 55% at 50% 0%, color-mix(in srgb, var(--accent) 20%, transparent), transparent 70%) padding-box,
    linear-gradient(var(--card), var(--card)) padding-box,
    radial-gradient(260px circle at ${mx}% ${my}%, color-mix(in srgb, var(--accent) 90%, white), transparent 65%) border-box,
    linear-gradient(color-mix(in srgb, var(--accent) 22%, transparent), color-mix(in srgb, var(--accent) 22%, transparent)) border-box`

  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse" || reduced) return
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    mx.set(px * 100)
    my.set(py * 100)
    ry.set((px - 0.5) * 7)
    rx.set(-(py - 0.5) * 7)
  }
  const onPointerLeave = () => {
    mx.set(50)
    my.set(0)
    rx.set(0)
    ry.set(0)
  }

  return (
    <div className="group/card relative h-full">
      {/* Karta ostidagi rangli nur */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-8 -bottom-3 h-14 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover/card:opacity-60"
        style={{ backgroundColor: current.to }}
      />

      <motion.article
        whileHover={{ y: -4 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        style={{ background, rotateX: rx, rotateY: ry, transformPerspective: 900, "--accent": current.to }}
        className="relative flex h-full flex-col rounded-3xl border border-transparent p-2 [--card:#ffffff] dark:[--card:#0a0828]"
      >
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

          {/* Hover'da rasm ustidan o'tadigan yorug' chiziq */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 z-5 w-2/5 -translate-x-full -skew-x-12 bg-linear-to-r from-transparent via-white/25 to-transparent opacity-0 transition-none group-hover:translate-x-[350%] group-hover:opacity-100 group-hover:transition-[transform,opacity] group-hover:duration-700 group-hover:ease-out"
          />

          {/* Progress chiziqlari */}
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

          {/* Yurakcha: bosilganda sakraydi va halqa tarqaladi */}
          <button
            type="button"
            aria-pressed={picked}
            aria-label={picked ? `Remove ${current.title}` : `Add ${current.title}`}
            onClick={() => onToggle(current.label)}
            className={`absolute right-2.5 top-7 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white transition-colors ${
              picked ? "bg-brand-rose" : "bg-black/45 backdrop-blur-sm hover:bg-black/65"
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

          {/* Chiplar: faol chip orqasidagi gradient bir chipdan ikkinchisiga sirpanadi */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {items.map((item, i) => {
              const isActive = i === active
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => goTo(i)}
                  className={`relative inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    isActive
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
      </motion.article>
    </div>
  )
})