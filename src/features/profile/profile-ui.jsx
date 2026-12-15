// profile-ui.jsx: umumiy yengil komponentlar. Blur, katta soya, gradient border YO'Q.
"use client"

import { useEffect } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"

/* ---------- Styles ---------- */

export const gradientText =
  "bg-linear-to-r from-brand-rose via-brand-violet to-brand-blue bg-clip-text text-transparent"

const btnBase =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-[transform,background-color,opacity] active:scale-[0.98]"

export const primaryBtn = `${btnBase} bg-linear-to-r from-brand-rose via-brand-violet to-brand-blue text-white hover:opacity-90`

export const ghostBtn = `${btnBase} border border-brand-violet/30 bg-brand-violet/5 hover:bg-brand-violet/10 dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10`

export const miniBox =
  "rounded-xl border border-brand-violet/20 bg-brand-violet/5 dark:border-white/10 dark:bg-white/5"

export const hoverRow = "transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-brand-violet/10"

export const inputCls =
  "w-full rounded-xl border border-brand-violet/25 bg-brand-violet/5 px-3.5 py-2.5 text-sm outline-none placeholder:text-muted-foreground/60 focus:border-brand-violet dark:border-white/15 dark:bg-white/5"

/* ---------- Components ---------- */

export function Panel({ children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-brand-violet/20 bg-white p-6 dark:border-white/10 dark:bg-[#0a0828] ${className}`}
    >
      {children}
    </section>
  )
}

export function PanelTitle({ icon: Icon, title, action, onAction, active }) {
  return (
    <div className="mb-5 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-violet/10 text-brand-violet dark:bg-brand-violet/20 dark:text-brand-textc">
          <Icon size={15} />
        </span>
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{title}</h2>
      </div>
      {action && (
        <button
          type="button"
          onClick={onAction}
          className={`cursor-pointer text-[11px] font-semibold uppercase tracking-widest transition-colors hover:text-brand-violet ${
            active ? "text-brand-violet" : "text-brand-blue dark:text-brand-cyan"
          }`}
        >
          {action}
        </button>
      )}
    </div>
  )
}

export function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  )
}

/**
 * Modal: animatsiyasiz, blur'siz. createPortal: body oxiriga chiqariladi,
 * shunda ota-elementlarning (transform, overflow) ta'siri bo'lmaydi.
 * wide=true: rasm kesish oynasi uchun kengroq.
 */
export function Modal({ title, onClose, children, wide = false }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-brand-violet/30 bg-white p-6 dark:bg-[#0a0828] ${
          wide ? "max-w-3xl" : "max-w-md"
        }`}
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-base font-semibold">{title}</h3>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  )
}

export function Toast({ toast }) {
  if (!toast) return null
  return (
    <div
      key={toast.id}
      role="status"
      className="fixed top-6 left-1/2 z-110 -translate-x-1/2 rounded-full border border-brand-violet/30 bg-white px-5 py-2.5 text-sm font-medium shadow-2xl dark:bg-[#0a0828] animate-[slideDownFromTop_0.35s_cubic-bezier(0.16,1,0.3,1)_both]"
    >
      {toast.msg}
    </div>
  )
}