// home-ui.jsx: Home page uchun umumiy komponentlar (Tailwind v4 sintaksisi)
"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { primaryBtn, ghostBtn } from "@/features/profile/profile-ui"

export const CONTAINER = "mx-auto w-full max-w-350 px-4 sm:px-6 lg:px-10"

export function Section({ id, className = "", children }) {
  return (
    <section id={id} className={`scroll-mt-24 py-16 sm:py-24 ${className}`}>
      <div className={CONTAINER}>{children}</div>
    </section>
  )
}

export function SectionHeading({ eyebrow, title, text, align = "center" }) {
  return (
    <div className={`mb-12 max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      {eyebrow && (
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-brand-blue dark:text-brand-cyan">{eyebrow}</p>
      )}
      <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-base leading-relaxed text-muted-foreground">{text}</p>}
    </div>
  )
}

/** Ekranga kirganda yumshoq paydo bo'ladi. "Reduced motion" HomePage'dagi MotionConfig orqali hurmat qilinadi. */
export function Reveal({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.6, delay: delay / 1000, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/** Link ko'rinishidagi tugma. variant: "primary" | "ghost" */
export function CtaLink({ href, variant = "primary", children, className = "" }) {
  const base = variant === "primary" ? primaryBtn : ghostBtn
  const Tag = href.startsWith("#") ? "a" : Link
  return (
    <Tag href={href} className={`${base} px-6! py-3! ${className}`}>
      {children}
    </Tag>
  )
}

/**
 * Sahifadagi CSS animatsiyalar kalitlari. HomePage'da BIR marta chiqariladi.
 *  - persona-marquee: Marquee lentasi (0 → -50%)
 *  - persona-fill:    slayd progress chizig'i (0 → 100%), avto-almashishni shu boshqaradi
 */
export function HomeKeyframes() {
  return (
    <style>{`
      @keyframes persona-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
      @keyframes persona-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
    `}</style>
  )
}

/**
 * Cheksiz marquee: toza CSS (transform), JS ishlamaydi.
 * Ro'yxat ikki marta chiziladi va -50% ga suriladi: shuning uchun tutashuv ko'rinmaydi.
 * Hover'da to'xtaydi; "reduced motion" da animatsiya o'rniga qo'lda scroll.
 */
export function Marquee({ children, reverse = false, duration = 50 }) {
  return (
    <div className="group overflow-hidden motion-reduce:overflow-x-auto">
      <div
        style={{ animationDuration: `${duration}s` }}
        className={`flex w-max animate-[persona-marquee_linear_infinite] will-change-transform group-hover:paused motion-reduce:animate-none ${
          reverse ? "shimmer-reverse" : ""
        }`}
      >
        <ul className="flex shrink-0 gap-4 pr-4">{children}</ul>
        <ul className="flex shrink-0 gap-4 pr-4" aria-hidden="true">
          {children}
        </ul>
      </div>
    </div>
  )
}
