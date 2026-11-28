// home-sections.jsx: Home page bo'limlari. Har biri ma'lumotni home-data.js dan oladi.
"use client"

import { useEffect, useMemo, useState } from "react"
import { ArrowRight, Check, ChevronDown, ExternalLink, Music, RotateCcw, Shuffle } from "lucide-react"
import { BLOCK_TYPES, glowBackground } from "@/components/profile/profile-lib"
import { Panel, gradientText, miniBox } from "@/components/profile/profile-ui"
import {
  BLOCK_SAMPLES, DEMO_DEFAULT, DEMO_PEOPLE, FAQS, FEATURES, HERO_PERSONAS, INTEREST_POOL, ROUTES, STATS, STEPS,
} from "./home-data"
import {
  bannerGradient, calcResonance, pickRandom, sharedTags, useCountUp, useInView, usePrefersReducedMotion,
} from "./home-lib"
import { CONTAINER, CtaLink, Meter, Reveal, Section, SectionHeading } from "./home-ui"

/* ================= HERO ================= */

function PersonaPreview({ persona }) {
  return (
    <div
      key={persona.id}
      className="animate-in fade-in overflow-hidden rounded-2xl border border-brand-violet/20 bg-white duration-500 dark:border-white/10 dark:bg-[#0a0828]"
    >
      <div className="h-28 sm:h-36" style={{ backgroundImage: bannerGradient(persona.colors) }} />
      <div className="px-5 pb-6 sm:px-7" style={{ backgroundImage: glowBackground(persona.colors) }}>
        <div className="-mt-10 flex items-end justify-between gap-3">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-brand-rose via-brand-violet to-brand-blue font-saira-stencil text-3xl text-white dark:border-[#0a0828]">
            {persona.name[0]}
          </div>
          <span className="mb-1 rounded-full bg-brand-violet/10 px-3 py-1 text-xs font-semibold text-brand-violet dark:text-brand-textc">
            {persona.resonance}% resonance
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

        <div className={`${miniBox} mt-5 flex items-center gap-3 px-4 py-3`}>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1DB954] text-black">
            <Music size={16} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{persona.playlist}</p>
            <p className="text-xs text-muted-foreground">Playlist · Spotify</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export function Hero({ cta }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduced = usePrefersReducedMotion()
  const persona = HERO_PERSONAS[index]

  // Namunaviy profillar har 5 soniyada almashadi (hover/focus bo'lganda yoki "reduced motion" da to'xtaydi)
  useEffect(() => {
    if (paused || reduced) return
    const id = setInterval(() => setIndex((i) => (i + 1) % HERO_PERSONAS.length), 5000)
    return () => clearInterval(id)
  }, [paused, reduced])

  return (
    <section className="pb-16 pt-32 sm:pb-24 sm:pt-40" style={{ backgroundImage: glowBackground(persona.colors) }}>
      <div className={`${CONTAINER} grid items-center gap-12 lg:grid-cols-2 lg:gap-16`}>
        <div>
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-blue/20 bg-brand-blue/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-brand-blue dark:border-brand-cyan/15 dark:bg-brand-cyan/5 dark:text-brand-cyan">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan" />
            Your taste, your story
          </p>
          <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl">
            Show who <span className={gradientText}>you are.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Build a profile from banners, blocks, playlists and interests. Then find the people whose taste resonates with yours.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <CtaLink href={cta.href}>
              {cta.label}
              <ArrowRight size={16} />
            </CtaLink>
            <CtaLink href="#how" variant="ghost">
              See how it works
            </CtaLink>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {["Sign in with email", "Edit anytime", "One shareable link"].map((item) => (
              <li key={item} className="inline-flex items-center gap-2">
                <Check size={14} className="text-brand-violet dark:text-brand-textc" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          className="mx-auto w-full max-w-lg"
        >
          <PersonaPreview persona={persona} />
          <div className="mt-4 flex items-center justify-center gap-2" role="tablist" aria-label="Sample profiles">
            {HERO_PERSONAS.map((p, i) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Show ${p.name}`}
                onClick={() => setIndex(i)}
                className={`h-2 cursor-pointer rounded-full transition-[width,background-color] ${
                  i === index ? "w-6 bg-brand-violet" : "w-2 bg-brand-violet/30 hover:bg-brand-violet/50"
                }`}
              />
            ))}
          </div>
          <p className="mt-3 text-center text-xs text-muted-foreground">Sample profiles</p>
        </div>
      </div>
    </section>
  )
}

/* ================= STATS ================= */

function StatItem({ value, label, active }) {
  const shown = useCountUp(value, active)
  return (
    <div className="text-center">
      <p className={`text-4xl font-semibold tabular-nums ${gradientText}`}>{shown}</p>
      <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
    </div>
  )
}

export function Stats() {
  const [ref, inView] = useInView()
  return (
    <section ref={ref} className="border-y border-brand-violet/15 py-10 dark:border-white/10">
      <div className={`${CONTAINER} grid grid-cols-2 gap-8 lg:grid-cols-4`}>
        {STATS.map((s) => (
          <StatItem key={s.label} {...s} active={inView} />
        ))}
      </div>
    </section>
  )
}

/* ================= FEATURES ================= */

export function Features() {
  return (
    <Section id="features">
      <SectionHeading
        eyebrow="Features"
        title="Everything your profile needs"
        text="Express yourself with blocks, taste and music, and let your page do the talking."
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={(i % 3) * 80}>
            <Panel className="h-full transition-transform hover:-translate-y-1">
              <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-rose/15 via-brand-violet/15 to-brand-blue/15 text-brand-violet dark:text-brand-textc">
                <Icon size={20} />
              </span>
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </Panel>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

/* ================= HOW IT WORKS ================= */

export function HowItWorks() {
  return (
    <Section id="how" className="bg-brand-violet/[0.03] dark:bg-white/[0.02]">
      <SectionHeading eyebrow="How it works" title="From sign-up to shareable in minutes" />
      <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 80}>
            <li className="h-full list-none">
              <Panel className="h-full">
                <div className="mb-4 flex items-center justify-between">
                  <span className={`text-4xl font-semibold tabular-nums ${gradientText}`}>{String(i + 1).padStart(2, "0")}</span>
                  <Icon size={20} className="text-brand-violet dark:text-brand-textc" />
                </div>
                <h3 className="text-base font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </Panel>
            </li>
          </Reveal>
        ))}
      </ol>
    </Section>
  )
}

/* ================= RESONANCE DEMO ================= */

export function ResonanceDemo() {
  const [selected, setSelected] = useState(DEMO_DEFAULT)

  const toggle = (tag) =>
    setSelected((cur) => (cur.includes(tag) ? cur.filter((t) => t !== tag) : [...cur, tag]))

  const results = useMemo(
    () =>
      DEMO_PEOPLE.map((p) => ({ ...p, score: calcResonance(selected, p.tags), shared: sharedTags(selected, p.tags) })).sort(
        (a, b) => b.score - a.score
      ),
    [selected]
  )

  return (
    <Section id="demo">
      <SectionHeading
        eyebrow="Live demo"
        title="See resonance in action"
        text="Pick a few interests and watch the matches reorder in real time."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Your interests ({selected.length})</h3>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setSelected(pickRandom(INTEREST_POOL, 4))}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-brand-blue transition-colors hover:bg-brand-violet/10 dark:text-brand-cyan"
              >
                <Shuffle size={13} />
                Random
              </button>
              <button
                type="button"
                onClick={() => setSelected([])}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-brand-violet/10"
              >
                <RotateCcw size={13} />
                Clear
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {INTEREST_POOL.map((tag) => {
              const active = selected.includes(tag)
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggle(tag)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-transparent bg-gradient-to-r from-brand-rose via-brand-violet to-brand-blue text-white"
                      : "border-brand-violet/25 bg-brand-violet/5 hover:bg-brand-violet/10 dark:border-white/15 dark:bg-white/5"
                  }`}
                >
                  {tag}
                </button>
              )
            })}
          </div>
        </Panel>

        <Panel>
          <h3 className="mb-5 text-sm font-semibold">Your matches</h3>
          {selected.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">Pick a few interests to see who resonates.</p>
          ) : (
            <ul className="space-y-5">
              {results.map((p) => (
                <li key={p.name}>
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-rose via-brand-violet to-brand-blue text-sm font-semibold text-white">
                        {p.name[0]}
                      </span>
                      <div>
                        <p className="text-sm font-semibold">{p.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {p.shared.length ? p.shared.join(" · ") : "No shared interests yet"}
                        </p>
                      </div>
                    </div>
                    <span className={`text-lg font-semibold tabular-nums ${gradientText}`}>{p.score}%</span>
                  </div>
                  <Meter value={p.score} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </Section>
  )
}

/* ================= BLOCKS SHOWCASE ================= */

export function BlocksShowcase() {
  return (
    <Section className="bg-brand-violet/[0.03] dark:bg-white/[0.02]">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading
            align="left"
            eyebrow="Blocks"
            title="Say it your way"
            text="Mix quotes, traits, favorites and links. Add, edit and reorder them whenever your mood changes."
          />
          <CtaLink href={ROUTES.signup}>
            Start building
            <ArrowRight size={16} />
          </CtaLink>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {BLOCK_SAMPLES.map((b, i) => {
            const { icon: Icon, tone } = BLOCK_TYPES[b.type]
            return (
              <Reveal key={b.type} delay={i * 80}>
                <article className={`${miniBox} flex h-full flex-col gap-3 bg-white p-5 dark:bg-[#0a0828]`}>
                  <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] ${tone}`}>
                    <Icon size={11} />
                    {b.type}
                  </span>
                  <p className="flex-1 text-sm font-light leading-relaxed">{b.text}</p>
                  {b.url && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-blue dark:text-brand-cyan">
                      <ExternalLink size={11} />
                      {b.url}
                    </span>
                  )}
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </Section>
  )
}

/* ================= FAQ ================= */

export function Faq() {
  const [open, setOpen] = useState(0)

  return (
    <Section id="faq">
      <SectionHeading eyebrow="FAQ" title="Questions, answered" />
      <div className="mx-auto max-w-3xl space-y-3">
        {FAQS.map(({ q, a }, i) => {
          const isOpen = open === i
          return (
            <Panel key={q} className="!p-0">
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

/* ================= FINAL CTA ================= */

export function FinalCta({ cta }) {
  return (
    <Section>
      <Reveal>
        <div className="rounded-3xl bg-gradient-to-br from-brand-violet via-brand-blue to-brand-rose px-6 py-14 text-center text-white sm:px-12 sm:py-20">
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">Ready to show who you are?</h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-white/80">
            Create your Persona in minutes and share one link that says it all.
          </p>
          <a
            href={cta.href}
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-brand-violet transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
          >
            {cta.label}
            <ArrowRight size={16} />
          </a>
        </div>
      </Reveal>
    </Section>
  )
}
