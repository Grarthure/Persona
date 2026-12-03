"use client"

import { useEffect, useRef, useState } from "react"
import { useLenis } from "@studio-freight/react-lenis"
import { AnimatePresence, motion, useScroll, useMotionValueEvent, useMotionValue, useSpring, useTransform } from "motion/react"
import { ArrowRight, ChevronDown, Clapperboard, Mountain, Music, X } from "lucide-react"
import { glowBackground } from "@/features/profile/profile-lib"
import { Panel, gradientText } from "@/features/profile/profile-ui"
import { EXPRESS, FAQS, FINAL, FRIENDS, HERO, HERO_PERSONAS, INTEREST_CARDS } from "./home-data"
import { InterestCard } from "./home-cards"
import { bannerGradient, useInView, usePrefersReducedMotion } from "./home-lib"
import { CONTAINER, CtaLink, Marquee, Reveal, Section, SectionHeading } from "./home-ui"


const TINT = "bg-brand-violet/3 dark:bg-white/2"
const EASE = [0.22, 1, 0.36, 1]

/* Hero section */



function useScrollProgress(ref) {
  const progress = useMotionValue(0)
  const rectRef = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      rectRef.current = {
        start: r.top + window.scrollY - window.innerHeight,
        end: r.bottom + window.scrollY,
      }
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener("resize", measure)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [ref])

  useLenis(({ scroll }) => {
    const r = rectRef.current
    if (!r) return
    const span = r.end - r.start || 1
    progress.set(Math.min(1, Math.max(0, (scroll - r.start) / span)))
  })

  return progress
}

function PersonaPreview({ persona }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="overflow-hidden rounded-2xl border border-brand-violet/20 bg-white dark:border-white/10 dark:bg-[#0a0828]"
    >
      <div className="h-28 sm:h-36" style={{ backgroundImage: bannerGradient(persona.colors) }} />
      <div className="px-5 pb-6 sm:px-7" style={{ backgroundImage: glowBackground(persona.colors) }}>
        <div className="-mt-10 flex items-end justify-between gap-3">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-linear-to-br from-brand-rose via-brand-violet to-brand-blue font-saira-stencil text-3xl text-white dark:border-[#0a0828]">
            {persona.name[0]}
          </div>
          <span className="mb-1 rounded-full bg-brand-violet/10 px-3 py-1 text-xs font-semibold text-brand-violet dark:text-brand-textc">
            {persona.inCommon} in common
          </span>
        </div>

        <h3 className="mt-3 text-xl font-semibold">{persona.name}</h3>
        <p className="text-sm text-muted-foreground">@{persona.username}</p>
        <p className="mt-3 text-sm leading-relaxed text-foreground/80">{persona.bio}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {persona.tags.map((tag) => (
            <span key={tag} className="rounded-full border border-brand-violet/25 bg-brand-violet/5 px-3 py-1 text-xs font-medium dark:border-white/15 dark:bg-white/5">
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-xl border border-brand-violet/20 bg-brand-violet/5 px-4 py-3 dark:border-white/10 dark:bg-white/5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1DB954] text-sm font-bold text-black">♪</span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{persona.playlist}</p>
            <p className="text-xs text-muted-foreground">Playlist · Spotify</p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

/** Adds a subtle 3D tilt based on pointer movement. */
function Tilt({ children }) {
  const rx = useSpring(0, { stiffness: 160, damping: 16 })
  const ry = useSpring(0, { stiffness: 160, damping: 16 })

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 10)
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 10)
  }
  const reset = () => {
    rx.set(0)
    ry.set(0)
  }

  return (
    <motion.div onPointerMove={onMove} onPointerLeave={reset} style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}>
      {children}
    </motion.div>
  )
}

const BADGES = [
  { icon: Clapperboard, text: "Interstellar", pos: "-left-8 top-12" },
  { icon: Music, text: "The Weeknd", pos: "-right-8 top-1/3" },
  { icon: Mountain, text: "Hiking", pos: "-left-4 bottom-28" },
]

function FloatingBadges() {
  return BADGES.map(({ icon: Icon, text, pos }, i) => (
    <motion.span
      key={text}
      animate={{ y: [0, -8, 0] }}
      transition={{ duration: 4 + i, repeat: Infinity, ease: "easeInOut" }}
      className={`pointer-events-none absolute z-10 hidden items-center gap-2 rounded-full border border-brand-violet/25 bg-white px-3.5 py-2 text-xs font-medium shadow-sm lg:inline-flex dark:border-white/15 dark:bg-[#0a0828] ${pos}`}
    >
      <Icon size={13} className="text-brand-violet dark:text-brand-textc" />
      {text}
    </motion.span>
  ))
}

export function Hero({ cta }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduced = usePrefersReducedMotion()
  const persona = HERO_PERSONAS[index]
  const [before, after] = HERO.question.split(HERO.highlight)

  // Rotate sample profiles every 5 seconds unless paused or reduced motion is enabled.
  useEffect(() => {
    if (paused || reduced) return
    const id = setInterval(() => setIndex((i) => (i + 1) % HERO_PERSONAS.length), 5000)
    return () => clearInterval(id)
  }, [paused, reduced])

  return (
    <section className="pb-16 pt-32 sm:pb-24 sm:pt-40" style={{ backgroundImage: glowBackground(persona.colors) }}>
      <div className={`${CONTAINER} grid items-center gap-14 lg:grid-cols-2 lg:gap-20`}>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
          <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl">
            {before}
            <span className={gradientText}>{HERO.highlight}</span>
            {after}
          </h1>
          <p className="mt-6 max-w-xl text-xl text-foreground/85 sm:text-2xl">{HERO.lead}</p>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">{HERO.text}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <CtaLink href={cta.href}>
              {cta.label}
              <ArrowRight size={16} />
            </CtaLink>
            <CtaLink href="#interests" variant="ghost">
              {HERO.secondary}
            </CtaLink>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          className="relative mx-auto w-full max-w-lg"
        >
          <FloatingBadges />
          <Tilt>
            <AnimatePresence mode="wait">
              <PersonaPreview key={persona.id} persona={persona} />
            </AnimatePresence>
          </Tilt>
          <div className="mt-4 flex items-center justify-center gap-2" role="tablist" aria-label="Sample profiles">
            {HERO_PERSONAS.map((p, i) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Show ${p.name}`}
                onClick={() => setIndex(i)}
                className={`h-2 cursor-pointer rounded-full transition-[width,background-color] ${i === index ? "w-6 bg-brand-violet" : "w-2 bg-brand-violet/30 hover:bg-brand-violet/50"
                  }`}
              />
            ))}
          </div>
          <p className="mt-3 text-center text-xs text-muted-foreground">Sample profiles</p>
        </motion.div>
      </div>
    </section>
  )
}


function useColumns() {
  const [cols, setCols] = useState(3)
  useEffect(() => {
    const md = window.matchMedia("(min-width: 768px)")
    const lg = window.matchMedia("(min-width: 1024px)")
    const update = () => setCols(lg.matches ? 3 : md.matches ? 2 : 1)
    update()
    md.addEventListener("change", update)
    lg.addEventListener("change", update)
    return () => {
      md.removeEventListener("change", update)
      lg.removeEventListener("change", update)
    }
  }, [])
  return cols
}

/** Moves cards toward the center as they enter view and outward as they leave. */
function CardSlot({ dir, spread, rise, delay, children }) {
  const ref = useRef(null)
  const reduced = usePrefersReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })

  const rawX = useTransform(scrollYProgress, [0, 0.35, 0.65, 1], [-dir * spread, 0, 0, dir * spread])
  const rawY = useTransform(scrollYProgress, [0, 1], [rise, -rise])
  const x = useSpring(rawX, { stiffness: 110, damping: 24, mass: 0.5 })
  const y = useSpring(rawY, { stiffness: 110, damping: 24, mass: 0.5 })

  return (
    // Keep the scroll target untransformed so its layout measurements remain stable.
    <div ref={ref} className="w-[82%] shrink-0 snap-center md:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]">
      <motion.div style={reduced ? undefined : { x, y }} className="h-full">
        <motion.div
          initial={reduced ? false : { opacity: 0, scale: 0.92, filter: "blur(8px)" }}
          whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={{ type: "spring", stiffness: 90, damping: 18, delay }}
          className="h-full"
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  )
}

export function InterestCards({ picks, onToggle }) {
  const cols = useColumns()
  const total = INTEREST_CARDS.length
  const gridRef = useRef(null)
  const [flip, setFlip] = useState(false)

  const scrollYProgress = useScrollProgress(gridRef)
  useMotionValueEvent(scrollYProgress, "change", (v) => setFlip(v > 0.5))

  return (
    <Section id="interests" className="pt-4!">
      <div className="md:overflow-x-clip">
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 py-6 scrollbar-none md:mx-0 md:snap-none md:flex-wrap md:justify-center md:gap-6 md:overflow-visible md:px-0 lg:py-16 [&::-webkit-scrollbar]:hidden">
          {INTEREST_CARDS.map((card, i) => {
            // Set the movement direction based on the card position in its row.
            const row = Math.floor(i / cols)
            const inRow = Math.min(cols, total - row * cols)
            const pos = i % cols
            const dir = cols === 1 ? 0 : inRow === 1 ? 0 : (pos / (inRow - 1)) * 2 - 1

            const spread = cols === 1 ? 0 : cols === 2 ? 40 : 90 // sideways travel, px
            const rise = cols === 1 ? 0 : dir === 0 ? 80 : 40 // upward travel, px

            return (
              <CardSlot key={card.id} dir={dir} spread={spread} rise={rise} delay={(pos % 3) * 0.08}>
                <InterestCard card={card} index={i} picks={picks} onToggle={onToggle} />
              </CardSlot>
            )
          })}
        </div>
      </div>
    </Section>
  )
}
/* Expression options */

// Vary chip sizes to create a cloud-like layout.
const CHIP_SIZES = ["px-4 py-2 text-sm", "px-6 py-3 text-lg", "px-5 py-2.5 text-base", "px-4 py-2 text-sm", "px-6 py-3 text-lg"]

export function Express() {
  const [open, setOpen] = useState(0)
  const [manual, setManual] = useState(false) // foydalanuvchi o'zi tanlasa, avto-almashish to'xtaydi
  const [ref, visible] = useInView({ once: false })
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (manual || reduced || !visible) return
    const id = setInterval(() => setOpen((i) => (i + 1) % EXPRESS.items.length), 3200)
    return () => clearInterval(id)
  }, [manual, reduced, visible])

  return (
    <Section className={TINT}>
      <div ref={ref}>
        <SectionHeading title={EXPRESS.title} text={EXPRESS.text} />

        <div className="mx-auto flex max-w-5xl flex-wrap items-start justify-center gap-3">
          {EXPRESS.items.map(({ label, icon: Icon, example }, i) => {
            const isOpen = i === open
            return (
              <motion.button
                key={label}
                layout
                type="button"
                aria-expanded={isOpen}
                onClick={() => {
                  setOpen(isOpen ? -1 : i)
                  setManual(true)
                }}
                transition={{ layout: { type: "spring", stiffness: 380, damping: 34 } }}
                style={{ borderRadius: 22 }}
                className={`cursor-pointer border text-left font-medium ${isOpen
                    ? "max-w-xs border-transparent bg-linear-to-br from-brand-rose via-brand-violet to-brand-blue px-5 py-3 text-base text-white"
                    : `${CHIP_SIZES[i % CHIP_SIZES.length]} border-brand-violet/25 bg-white hover:bg-brand-violet/10 dark:border-white/15 dark:bg-white/5`
                  }`}
              >
                <motion.span layout="position" className="flex items-center gap-2">
                  <Icon size={isOpen ? 16 : 15} className={isOpen ? "" : "text-brand-violet dark:text-brand-textc"} />
                  {label}
                </motion.span>
                {isOpen && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.12 }}
                    className="mt-2 text-sm font-normal leading-snug text-white/90"
                  >
                    {example}
                  </motion.p>
                )}
              </motion.button>
            )
          })}
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">{EXPRESS.hint}</p>
      </div>
    </Section>
  )
}

/* Friends with shared interests */

function PersonCard({ person, picks }) {
  const shared = person.picks.filter((p) => picks.includes(p)).length
  return (
    <li className="w-75 cursor-pointer shrink-0 rounded-2xl border border-brand-violet/20 bg-white p-4 dark:border-white/10 dark:bg-[#0a0828]">
      <div className="flex items-center gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
          style={{ backgroundImage: `linear-gradient(135deg, hsl(${person.hue} 75% 55%), hsl(${person.hue + 50} 75% 48%))` }}
        >
          {person.name[0]}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{person.name}</p>
          <p className="truncate text-xs text-muted-foreground">@{person.handle}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${shared ? "bg-linear-to-r from-brand-rose via-brand-violet to-brand-blue text-white" : "bg-brand-violet/10 text-muted-foreground"
            }`}
        >
          {shared} in common
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {person.picks.map((tag) => (
          <span
            key={tag}
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${picks.includes(tag)
                ? "bg-brand-violet/15 text-brand-violet ring-1 ring-brand-violet/40 dark:text-brand-textc"
                : "bg-black/5 text-muted-foreground dark:bg-white/5"
              }`}
          >
            {tag}
          </span>
        ))}
      </div>
    </li>
  )
}

export function Friends({ picks, onToggle, onClear, cta }) {
  const half = Math.ceil(FRIENDS.people.length / 2)
  const rows = [FRIENDS.people.slice(0, half), FRIENDS.people.slice(half)]

  return (
    <Section className="overflow-hidden">
      <SectionHeading title={FRIENDS.title} text={FRIENDS.text} />

      {/* Selected interests from the cards appear here. */}
      <div className="mx-auto mb-10 flex max-w-3xl flex-wrap items-center justify-center gap-2">
        {picks.length === 0 ? (
          <p className="text-sm text-muted-foreground">{FRIENDS.empty}</p>
        ) : (
          <>
            <AnimatePresence initial={false}>
              {picks.map((tag) => (
                <motion.button
                  key={tag}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  type="button"
                  aria-label={`Remove ${tag}`}
                  onClick={() => onToggle(tag)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-linear-to-r from-brand-rose via-brand-violet to-brand-blue px-3.5 py-1.5 text-xs font-medium text-white"
                >
                  {tag}
                  <X size={12} />
                </motion.button>
              ))}
            </AnimatePresence>
            <button
              type="button"
              onClick={onClear}
              className="cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-brand-violet/10"
            >
              Clear
            </button>
          </>
        )}
      </div>

      <div className="relative -mx-4 space-y-4 sm:-mx-6 lg:-mx-10">
        {rows.map((people, i) => (
          <Marquee key={i} reverse={i === 1} duration={i === 0 ? 55 : 65}>
            {people.map((person) => (
              <PersonCard key={person.handle} person={person} picks={picks} />
            ))}
          </Marquee>
        ))}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-linear-to-r from-background to-transparent sm:w-40" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-linear-to-l from-background to-transparent sm:w-40" />
      </div>

      <div className="mt-12 flex flex-col items-center gap-3">
        <CtaLink href={cta.href}>
          {FRIENDS.cta}
          <ArrowRight size={16} />
        </CtaLink>
        <p className="text-xs text-muted-foreground">{FRIENDS.hint}</p>
      </div>
    </Section>
  )
}

/* FAQ */

export function Faq() {
  const [open, setOpen] = useState(0)

  return (
    <Section id="faq">
      <SectionHeading eyebrow="FAQ" title="Questions, answered" />
      <div className="mx-auto max-w-3xl space-y-3">
        {FAQS.map(({ q, a }, i) => {
          const isOpen = open === i
          return (
            <Panel key={q} className="p-0!">
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${i}`}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left text-sm font-semibold"
                >
                  {q}
                  <ChevronDown size={18} className={`shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </button>
              </h3>
              <div
                id={`faq-panel-${i}`}
                role="region"
                className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              >
                <div className="overflow-hidden">
                  <p className="px-6 pb-5 text-sm leading-relaxed text-muted-foreground">{a}</p>
                </div>
              </div>
            </Panel>
          )
        })}
      </div>
    </Section>
  )
}

/* Final call to action */

export function FinalCta({ cta }) {
  return (
    <Section>
      <Reveal>
        <div className="rounded-3xl bg-linear-to-br from-brand-violet via-brand-blue to-brand-rose px-6 py-14 text-center text-white sm:px-12 sm:py-20">
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">{FINAL.title}</h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-white/80">{FINAL.text}</p>
          <motion.a
            href={cta.href}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-brand-violet"
          >
            {FINAL.cta}
            <ArrowRight size={16} />
          </motion.a>
        </div>
      </Reveal>
    </Section>
  )
}
