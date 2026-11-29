// home-ui.jsx: Home page uchun umumiy komponentlar
"use client"

import Link from "next/link"
import { primaryBtn, ghostBtn } from "@/components/profile/profile-ui"
import { useInView } from "./home-lib"

export const CONTAINER = "mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-10"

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
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-brand-blue dark:text-brand-cyan">
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-base leading-relaxed text-muted-foreground">{text}</p>}
    </div>
  )
}

/** Ekranga kirganda yumshoq paydo bo'ladi (faqat opacity + transform: GPU'da ishlaydi) */
export function Reveal({ children, delay = 0, className = "" }) {
  const [ref, visible] = useInView()
  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delay}ms` : "0ms" }}
      className={`transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none ${
        visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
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

/** Foiz ko'rsatkichi: transform bilan to'ladi (layout'ni qayta hisoblamaydi) */
export function Meter({ value }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-brand-violet/10 dark:bg-white/10">
      <div
        className="h-full w-full origin-left rounded-full bg-linear-to-r from-brand-rose via-brand-violet to-brand-blue transition-transform duration-500 ease-out"
        style={{ transform: `scaleX(${value / 100})` }}
      />
    </div>
  )
}
