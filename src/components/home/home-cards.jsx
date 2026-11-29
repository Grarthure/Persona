// home-cards.jsx: ixcham interest karta. Tepada surib almashtiriladigan rasmli slayder, pastda savol va ma'lumot.
"use client"

import { memo, useCallback, useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ChevronLeft, ChevronRight, Heart } from "lucide-react"
import { preloadCovers, useCover, useInView, usePrefersReducedMotion } from "./home-lib"

// dir: 1 = keyingisi (o'ngdan kiradi), -1 = oldingisi (chapdan kiradi)
const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? "28%" : "-28%", opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? "-28%" : "28%", opacity: 0 }),
}

/** Rasm (yoki gradient) + pastida sarlavha va tavsif */
function Slide({ item }) {
  const src = useCover(item)
  const [failed, setFailed] = useState(false)

  useEffect(() => setFailed(false), [src])

  return (
    <div className="h-full w-full" style={{ backgroundImage: `linear-gradient(160deg, ${item.from}, ${item.to})` }}>
      {src && !failed && (
        <img
          src={src}
          alt={item.title}
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/45 to-transparent p-4 pt-14 text-white">
        <h4 className="text-lg font-semibold leading-tight">{item.title}</h4>
        <p className="text-xs text-white/70">{item.meta}</p>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-white/85">{item.text}</p>
      </div>
    </div>
  )
}

const ctrl =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white transition-[background-color,opacity] hover:bg-black/65"

/**
 * picks: tanlanganlar (butun sahifada umumiy, Friends bo'limi shundan foydalanadi).
 * index: kartalar bir vaqtda almashmasligi uchun avto-almashish tezligini biroz farqlaydi.
 */
export const InterestCard = memo(function InterestCard({ card, index, picks, onToggle }) {
  const { items } = card
  const n = items.length
  const [[active, dir], setSlide] = useState([0, 1])
  const [hover, setHover] = useState(false)
  const [ref, visible] = useInView({ once: false })
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (visible) preloadCovers(items)
  }, [visible, items])

  const paginate = useCallback((d) => setSlide(([i]) => [(i + d + n) % n, d]), [n])
  const goTo = (i) => setSlide(([cur]) => [i, i >= cur ? 1 : -1])

  // Avto-almashish: faqat ekranda ko'ringanda, hover bo'lmaganda va "reduced motion" yoqilmaganda
  useEffect(() => {
    if (!visible || hover || reduced) return
    const id = setInterval(() => paginate(1), 4200 + index * 350)
    return () => clearInterval(id)
  }, [visible, hover, reduced, index, paginate])

  const current = items[active]
  const picked = picks.includes(current.label)

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-brand-violet/20 bg-white dark:border-white/10 dark:bg-[#0a0828]"
    >
      <div
        ref={ref}
        role="region"
        aria-roledescription="carousel"
        aria-label={card.label}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        className="group relative aspect-16/11 overflow-hidden"
      >
        <AnimatePresence initial={false} custom={dir}>
          <motion.div
            key={active}
            custom={dir}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={(_, info) => Math.abs(info.offset.x) > 50 && paginate(info.offset.x < 0 ? 1 : -1)}
            className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
          >
            <Slide item={current} />
          </motion.div>
        </AnimatePresence>

        <div className="pointer-events-none absolute left-3 right-14 top-3.5 flex gap-1.5">
          {items.map((item, i) => (
            <button
              key={item.label}
              type="button"
              aria-label={`Show ${item.title}`}
              aria-current={i === active}
              onClick={() => goTo(i)}
              className={`pointer-events-auto h-1.5 cursor-pointer rounded-full transition-[width,background-color] ${
                i === active ? "w-6 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          aria-pressed={picked}
          aria-label={picked ? `Remove ${current.title}` : `Add ${current.title}`}
          onClick={() => onToggle(current.label)}
          className={`absolute right-2.5 top-2.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white transition-[transform,background-color] active:scale-90 ${
            picked ? "bg-brand-rose" : "bg-black/45 hover:bg-black/65"
          }`}
        >
          <Heart size={16} className={picked ? "fill-current" : ""} />
        </button>

        <button type="button" aria-label="Previous" onClick={() => paginate(-1)} className={`${ctrl} absolute left-2.5 top-1/2 hidden -translate-y-1/2 opacity-0 focus-visible:opacity-100 group-hover:opacity-100 sm:flex`}>
          <ChevronLeft size={16} />
        </button>
        <button type="button" aria-label="Next" onClick={() => paginate(1)} className={`${ctrl} absolute right-2.5 top-1/2 hidden -translate-y-1/2 opacity-0 focus-visible:opacity-100 group-hover:opacity-100 sm:flex`}>
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-blue dark:text-brand-cyan">{card.label}</p>
        <h3 className="mt-1.5 text-base font-semibold leading-snug">{card.question}</h3>
        {card.text && <p className="mt-1 text-sm text-muted-foreground">{card.text}</p>}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {items.map((item, i) => (
            <button
              key={item.label}
              type="button"
              onClick={() => goTo(i)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                i === active
                  ? "border-transparent from-brand-rose bg-linear-to-r via-brand-violet to-brand-blue text-white"
                  : "border-brand-violet/25 bg-brand-violet/5 hover:bg-brand-violet/10 dark:border-white/15 dark:bg-white/5"
              }`}
            >
              {picks.includes(item.label) && <Heart size={10} className="fill-current" />}
              {item.title}
            </button>
          ))}
        </div>
      </div>
    </motion.article>
  )
})
