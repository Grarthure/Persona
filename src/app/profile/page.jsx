"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  Activity,
  Award,
  BadgeCheck,
  Bell,
  Calendar,
  Check,
  Clock,
  ExternalLink,
  Film,
  Flame,
  Globe,
  Heart,
  Link2,
  Lock,
  Mail,
  MapPin,
  Music,
  Pencil,
  Plus,
  Quote,
  Share2,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  TrendingUp,
  Users,
  X,
} from "lucide-react"

/* =====================================================================
   Dynamic profile page.
   - All data lives in one persisted state object (localStorage)
   - Edit profile, add/remove interests, links, blocks
   - Connect / disconnect matches, filter online
   - Retake quiz -> traits, stats, streak, achievements update live
   - Privacy toggles, live "time ago", animated counters & bars, toasts
   ===================================================================== */

const STORAGE_KEY = "persona:profile:v1"
const DAY = 864e5

const uid = () => Math.random().toString(36).slice(2, 9)
const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
const shortDate = () =>
  new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })

const BLOCK_TYPES = {
  Quote: {
    icon: Quote,
    tone: "bg-brand-violet/10 text-brand-violet dark:bg-brand-violet/25 dark:text-brand-textc",
  },
  Trait: {
    icon: Sparkles,
    tone: "bg-brand-cyan/15 text-brand-blue dark:bg-brand-cyan/15 dark:text-brand-cyan",
  },
  Favorite: {
    icon: Heart,
    tone: "bg-brand-rose/10 text-brand-rose dark:bg-brand-rose/20",
  },
  Link: {
    icon: Link2,
    tone: "bg-brand-blue/10 text-brand-blue dark:bg-brand-blue/25 dark:text-brand-cyan",
  },
}

const ACT_ICONS = {
  quiz: Trophy,
  match: Heart,
  block: Quote,
  profile: Pencil,
  join: Sparkles,
  interest: Sparkles,
  link: Link2,
  privacy: Lock,
}

const PRIVACY_META = [
  { label: "Profile", icon: Globe, options: ["Public", "Friends", "Private"] },
  { label: "Matches", icon: Users, options: ["Friends", "Public", "Private"] },
  { label: "Email", icon: Mail, options: ["Hidden", "Friends", "Public"] },
  { label: "Alerts", icon: Bell, options: ["On", "Off"] },
]

const QUIZ_POOL = [
  { title: "Night Owl", trait: null },
  { title: "Anime DNA", trait: "Anime" },
  { title: "Sound Taste", trait: "Music" },
  { title: "Movie Mood", trait: "Film" },
  { title: "Book Soul", trait: "Books" },
  { title: "Game Brain", trait: "Games" },
]

const DOMINANT = {
  Anime: "Dreamer",
  Film: "Cinephile",
  Music: "Wanderer",
  Books: "Thinker",
  Games: "Strategist",
}

const makeInitial = () => {
  const now = Date.now()
  return {
    profile: {
      name: "Lorem Ipsum",
      username: "loremipsum",
      bio: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.",
    },
    followers: 248,
    following: 130,
    streak: 9,
    lastActive: new Date(now - DAY).toDateString(),
    traits: [
      { label: "Anime", value: 82 },
      { label: "Film", value: 64 },
      { label: "Music", value: 71 },
      { label: "Books", value: 58 },
      { label: "Games", value: 76 },
    ],
    interests: [
      "Lo-fi",
      "Cyberpunk",
      "Slice of life",
      "Indie games",
      "Night walks",
      "Sci-fi",
      "Jazz",
      "Photography",
      "Minimalism",
      "Coffee",
    ],
    links: [
      { id: uid(), label: "Portfolio", url: "example.com" },
      { id: uid(), label: "Playlist", url: "spotify.com/lorem" },
      { id: uid(), label: "Anime list", url: "myanimelist.net/lorem" },
    ],
    matches: [
      { name: "Lorem Ipsum", resonance: 94, shared: "Anime · Lo-fi", online: true, connected: true },
      { name: "Dolor Sit", resonance: 88, shared: "Film · Jazz", online: false, connected: true },
      { name: "Amet Elit", resonance: 81, shared: "Games · Sci-fi", online: true, connected: false },
      { name: "Sed Eiusmod", resonance: 76, shared: "Books · Coffee", online: false, connected: false },
      { name: "Tempor Inc", resonance: 72, shared: "Music · Night walks", online: true, connected: false },
      { name: "Magna Aliqua", resonance: 69, shared: "Film · Minimalism", online: false, connected: false },
    ],
    blocks: [
      { id: uid(), type: "Quote", text: "\u201CLorem ipsum dolor sit amet, consectetur adipiscing elit.\u201D", url: "" },
      { id: uid(), type: "Trait", text: "Sed do eiusmod tempor incididunt ut labore.", url: "" },
      { id: uid(), type: "Favorite", text: "Ut enim ad minim veniam, quis nostrud.", url: "" },
      { id: uid(), type: "Link", text: "Duis aute irure dolor in reprehenderit.", url: "example.com/lorem" },
    ],
    quizzes: [
      { id: uid(), title: "Night Owl", score: 92, date: "Nov 24" },
      { id: uid(), title: "Anime DNA", score: 85, date: "Nov 20" },
      { id: uid(), title: "Sound Taste", score: 78, date: "Nov 16" },
      { id: uid(), title: "Movie Mood", score: 71, date: "Nov 12" },
    ],
    privacy: { Profile: "Public", Matches: "Friends", Email: "Hidden", Alerts: "On" },
    activity: [
      { id: uid(), type: "quiz", title: "Completed the \u201CNight Owl\u201D quiz", at: now - 2 * 36e5 },
      { id: uid(), type: "match", title: "Matched with Lorem Ipsum", at: now - 5 * 36e5 },
      { id: uid(), type: "block", title: "Added a new quote block", at: now - DAY },
      { id: uid(), type: "profile", title: "Updated nickname", at: now - 2 * DAY },
      { id: uid(), type: "join", title: "Joined Persona", at: now - 12 * DAY },
    ],
  }
}

/* ---------- Hooks ---------- */

function usePersisted(key, makeInitialValue) {
  const [value, setValue] = useState(makeInitialValue)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw) setValue(JSON.parse(raw))
    } catch {}
    setReady(true)
  }, [key])

  useEffect(() => {
    if (!ready) return
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {}
  }, [key, value, ready])

  return [value, setValue, ready]
}

function useCountUp(target, duration = 700) {
  const [display, setDisplay] = useState(0)
  const current = useRef(0)

  useEffect(() => {
    const from = current.current
    const start = performance.now()
    let raf
    const tick = (now) => {
      const p = clamp((now - start) / duration, 0, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      const val = from + (target - from) * eased
      current.current = val
      setDisplay(Math.round(val))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])

  return display
}

function useNow(interval = 30000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), interval)
    return () => clearInterval(id)
  }, [interval])
  return now
}

function timeAgo(ts, now) {
  const s = Math.max(0, Math.floor((now - ts) / 1000))
  if (s < 60) return "just now"
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d === 1) return "Yesterday"
  return `${d} days ago`
}

/* ---------- Shared styles ---------- */

const gradientText =
  "bg-gradient-to-r from-brand-rose via-brand-violet to-brand-blue bg-clip-text text-transparent"

const primaryBtn =
  "inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-rose via-brand-violet to-brand-blue py-3 text-sm font-semibold text-white shadow-[0_8px_25px_rgba(114,9,183,0.4)] transition-all hover:-translate-y-0.5 hover:opacity-90 hover:shadow-[0_12px_35px_rgba(114,9,183,0.55)] active:scale-[0.98] dark:shadow-[0_8px_30px_rgba(114,9,183,0.5),0_0_60px_rgba(67,97,238,0.2)]"

const ghostBtn =
  "inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-brand-violet/30 bg-brand-violet/5 py-3 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:bg-brand-violet/10 dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10"

const miniBox =
  "rounded-xl border border-brand-violet/20 bg-brand-violet/5 dark:border-white/10 dark:bg-white/5"

const inputCls =
  "w-full rounded-xl border border-brand-violet/25 bg-brand-violet/5 px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-brand-violet dark:border-white/15 dark:bg-white/5"

/* ---------- Building blocks ---------- */

function Card({ children, className = "" }) {
  return (
    <div
      className={`rounded-2xl bg-gradient-to-br from-brand-violet/50 via-brand-blue/30 to-brand-cyan/20 p-px shadow-[0_0_50px_rgba(114,9,183,0.15)] dark:from-brand-violet/60 dark:via-brand-blue/30 dark:to-brand-cyan/30 dark:shadow-[0_0_80px_rgba(114,9,183,0.25),0_30px_60px_rgba(0,0,0,0.5)] ${className}`}
    >
      <div className="relative h-full overflow-hidden rounded-2xl bg-white/80 p-6 backdrop-blur-2xl transition-all duration-300 dark:bg-[rgba(10,8,40,0.75)]">
        <div className="absolute left-[15%] right-[15%] top-0 h-px bg-gradient-to-r from-transparent via-brand-violet/30 to-transparent dark:via-white/15" />
        {children}
      </div>
    </div>
  )
}

function CardTitle({ icon: Icon, title, action, onAction, active }) {
  return (
    <div className="mb-5 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-violet/10 text-brand-violet dark:bg-brand-violet/20 dark:text-brand-textc">
          <Icon size={15} />
        </span>
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          {title}
        </h2>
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

function Badge({ children }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-brand-blue/20 bg-brand-blue/5 px-3 py-1 dark:border-brand-cyan/15 dark:bg-brand-cyan/5">
      <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan shadow-[0_0_6px_#4CC9F0]" />
      <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-brand-blue dark:text-brand-cyan">
        {children}
      </span>
    </div>
  )
}

function Avatar({ initial, size = "h-10 w-10", text = "text-sm", online }) {
  return (
    <div className="relative shrink-0">
      <div
        className={`${size} ${text} flex items-center justify-center rounded-full bg-gradient-to-br from-brand-rose via-brand-violet to-brand-blue font-semibold text-white`}
      >
        {initial}
      </div>
      {online && (
        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-400 dark:border-[#0a0828]" />
      )}
    </div>
  )
}

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div className="relative w-full max-w-md animate-in fade-in zoom-in-95">
        <Card>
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
        </Card>
      </div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  )
}

function StatCard({ label, value, suffix = "", icon: Icon }) {
  const shown = useCountUp(value)
  const prev = useRef(value)
  const [delta, setDelta] = useState(0)

  useEffect(() => {
    if (prev.current !== value) {
      setDelta(value - prev.current)
      prev.current = value
      const t = setTimeout(() => setDelta(0), 3000)
      return () => clearTimeout(t)
    }
  }, [value])

  return (
    <Card>
      <div className="flex items-start justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-rose/15 via-brand-violet/15 to-brand-blue/15 text-brand-violet dark:text-brand-textc">
          <Icon size={18} />
        </span>
        {delta !== 0 && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              delta > 0 ? "bg-emerald-500/10 text-emerald-500" : "bg-brand-rose/10 text-brand-rose"
            }`}
          >
            <TrendingUp size={10} className={delta < 0 ? "rotate-180" : ""} />
            {delta > 0 ? "+" : ""}
            {delta}
            {suffix}
          </span>
        )}
      </div>
      <p className={`mt-4 text-3xl font-semibold tabular-nums ${gradientText}`}>
        {shown}
        {suffix}
      </p>
      <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
    </Card>
  )
}

/* ---------- Page ---------- */

export default function ProfilePage() {
  const [data, setData, ready] = usePersisted(STORAGE_KEY, makeInitial)
  const now = useNow()

  const [mounted, setMounted] = useState(false)
  const [toast, setToast] = useState(null)
  const [modal, setModal] = useState(null) // "profile" | { block: obj|null }
  const [editInterests, setEditInterests] = useState(false)
  const [addingInterest, setAddingInterest] = useState(false)
  const [interestDraft, setInterestDraft] = useState("")
  const [editLinks, setEditLinks] = useState(false)
  const [linkDraft, setLinkDraft] = useState({ label: "", url: "" })
  const [matchFilter, setMatchFilter] = useState("all")
  const [showAllMatches, setShowAllMatches] = useState(false)
  const [showAllQuizzes, setShowAllQuizzes] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60)
    return () => clearTimeout(t)
  }, [])

  const notify = (msg) => setToast({ id: uid(), msg })
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2400)
    return () => clearTimeout(t)
  }, [toast])

  /** Apply a state change, bump the streak once per day, and log an activity. */
  const commit = (fn, act) =>
    setData((d) => {
      let n = fn(d)
      const today = new Date().toDateString()
      if (n.lastActive !== today) {
        const yesterday = new Date(Date.now() - DAY).toDateString()
        n = { ...n, streak: n.lastActive === yesterday ? n.streak + 1 : 1, lastActive: today }
      }
      if (act) {
        n = {
          ...n,
          activity: [{ id: uid(), type: act[0], title: act[1], at: Date.now() }, ...n.activity].slice(0, 8),
        }
      }
      return n
    })

  /* ----- Derived ----- */
  const { profile, traits, interests, links, matches, blocks, quizzes, privacy, activity } = data
  const connectedCount = matches.filter((m) => m.connected).length
  const resonance = quizzes.length
    ? Math.round(quizzes.reduce((s, q) => s + q.score, 0) / quizzes.length)
    : 0
  const topTrait = [...traits].sort((a, b) => b.value - a.value)[0]
  const traitValue = (label) => traits.find((t) => t.label === label)?.value ?? 0

  const stats = [
    { label: "Matches", value: connectedCount, icon: Users },
    { label: "Resonance", value: resonance, suffix: "%", icon: Sparkles },
    { label: "Quizzes", value: quizzes.length, icon: Trophy },
    { label: "Streak", value: data.streak, suffix: "d", icon: Flame },
  ]

  const achievements = useMemo(
    () => [
      { label: "First match", icon: Heart, unlocked: connectedCount >= 1 },
      { label: `${data.streak}-day streak`, key: "streak", icon: Flame, unlocked: data.streak >= 7 },
      { label: "Quiz master", icon: Trophy, unlocked: quizzes.length >= 5 },
      { label: "Top 1%", icon: Star, unlocked: resonance >= 90 },
      { label: "Cinephile", icon: Film, unlocked: traitValue("Film") >= 80 },
      { label: "Audiophile", icon: Music, unlocked: traitValue("Music") >= 80 },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [connectedCount, data.streak, quizzes.length, resonance, traits]
  )

  // Toast when a new achievement unlocks (not on first load)
  const prevUnlocked = useRef(null)
  useEffect(() => {
    if (!ready) return
    const keys = achievements.filter((a) => a.unlocked).map((a) => a.key || a.label)
    if (prevUnlocked.current) {
      const fresh = achievements.find(
        (a) => a.unlocked && !prevUnlocked.current.includes(a.key || a.label)
      )
      if (fresh) notify(`Achievement unlocked: ${fresh.label}`)
    }
    prevUnlocked.current = keys
  }, [achievements, ready])

  /* ----- Handlers ----- */
  const saveProfile = (form) => {
    const name = form.name.trim() || profile.name
    const username = form.username.trim().replace(/^@/, "") || profile.username
    commit((d) => ({ ...d, profile: { name, username, bio: form.bio.trim() } }), [
      "profile",
      name !== profile.name ? "Updated nickname" : "Updated profile",
    ])
    setModal(null)
    notify("Profile saved")
  }

  const addInterest = () => {
    const tag = interestDraft.trim()
    if (!tag) return setAddingInterest(false)
    if (interests.some((i) => i.toLowerCase() === tag.toLowerCase())) {
      notify("Already in your interests")
      return
    }
    commit((d) => ({ ...d, interests: [...d.interests, tag] }), ["interest", `Added interest “${tag}”`])
    setInterestDraft("")
    setAddingInterest(false)
  }

  const removeInterest = (tag) =>
    commit((d) => ({ ...d, interests: d.interests.filter((i) => i !== tag) }))

  const addLink = () => {
    const label = linkDraft.label.trim()
    const url = linkDraft.url.trim().replace(/^https?:\/\//, "")
    if (!label || !url) return notify("Fill in both label and URL")
    commit((d) => ({ ...d, links: [...d.links, { id: uid(), label, url }] }), ["link", `Added link “${label}”`])
    setLinkDraft({ label: "", url: "" })
  }

  const removeLink = (id) => commit((d) => ({ ...d, links: d.links.filter((l) => l.id !== id) }))

  const toggleMatch = (name) => {
    const m = matches.find((x) => x.name === name)
    commit(
      (d) => ({
        ...d,
        following: d.following + (m.connected ? -1 : 1),
        matches: d.matches.map((x) => (x.name === name ? { ...x, connected: !x.connected } : x)),
      }),
      m.connected ? null : ["match", `Matched with ${name}`]
    )
    notify(m.connected ? `Disconnected from ${name}` : `Connected with ${name}`)
  }

  const saveBlock = (form, existing) => {
    const text = form.text.trim()
    if (!text) return notify("Write something first")
    const block = { id: existing?.id || uid(), type: form.type, text, url: form.type === "Link" ? form.url.trim() : "" }
    commit(
      (d) => ({
        ...d,
        blocks: existing ? d.blocks.map((b) => (b.id === existing.id ? block : b)) : [...d.blocks, block],
      }),
      existing ? null : ["block", `Added a new ${form.type.toLowerCase()} block`]
    )
    setModal(null)
  }

  const deleteBlock = (id) => {
    commit((d) => ({ ...d, blocks: d.blocks.filter((b) => b.id !== id) }))
    setModal(null)
    notify("Block deleted")
  }

  const retakeQuiz = () => {
    const quiz = QUIZ_POOL[rand(0, QUIZ_POOL.length - 1)]
    const score = rand(60, 99)
    const traitKey = quiz.trait || traits[rand(0, traits.length - 1)].label
    commit(
      (d) => ({
        ...d,
        quizzes: [{ id: uid(), title: quiz.title, score, date: shortDate() }, ...d.quizzes],
        traits: d.traits.map((t) =>
          t.label === traitKey ? { ...t, value: clamp(t.value + Math.round((score - t.value) * 0.3), 5, 100) } : t
        ),
      }),
      ["quiz", `Completed the \u201C${quiz.title}\u201D quiz`]
    )
    notify(`${quiz.title}: ${score}%`)
  }

  const cyclePrivacy = (meta) => {
    const i = meta.options.indexOf(privacy[meta.label])
    const next = meta.options[(i + 1) % meta.options.length]
    commit((d) => ({ ...d, privacy: { ...d.privacy, [meta.label]: next } }), [
      "privacy",
      `${meta.label} set to ${next}`,
    ])
  }

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      notify("Link copied to clipboard")
    } catch {
      notify("Couldn't copy the link")
    }
  }

  const resetAll = () => {
    setData(makeInitial())
    notify("Profile reset")
  }

  const visibleMatches = [...matches]
    .filter((m) => (matchFilter === "online" ? m.online : true))
    .sort((a, b) => b.resonance - a.resonance)
    .slice(0, showAllMatches ? undefined : 4)

  const visibleQuizzes = showAllQuizzes ? quizzes : quizzes.slice(0, 4)

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background px-4 pb-16 pt-28 text-foreground transition-colors duration-300 sm:px-6 lg:px-8">
      {/* Orbs */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute -left-32 -top-32 h-[500px] w-[500px] animate-pulse rounded-full bg-brand-violet/20 blur-[100px] dark:bg-brand-violet/30" />
        <div className="absolute -bottom-32 -right-32 h-[450px] w-[450px] rounded-full bg-brand-blue/15 blur-[100px] dark:bg-brand-blue/25" />
        <div className="absolute right-1/4 top-1/3 h-[250px] w-[250px] rounded-full bg-brand-rose/10 blur-[80px] dark:bg-brand-rose/15" />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-[1400px] gap-6 lg:grid-cols-12">
        {/* ================= LEFT COLUMN ================= */}
        <aside className="space-y-6 lg:col-span-4 lg:self-start xl:col-span-3 lg:sticky lg:top-28">
          {/* Profile */}
          <Card>
            <div className="mb-6 flex justify-center">
              <Badge>Your Persona</Badge>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="rounded-full bg-gradient-to-br from-brand-rose via-brand-violet to-brand-blue p-[3px] shadow-[0_0_40px_rgba(114,9,183,0.45)]">
                <div className="flex h-28 w-28 items-center justify-center rounded-full bg-white dark:bg-[#0a0828]">
                  <span className={`font-saira-stencil text-5xl ${gradientText}`}>
                    {(profile.name[0] || "?").toUpperCase()}
                  </span>
                </div>
              </div>

              <h1 className="mt-5 text-2xl font-semibold tracking-wide">{profile.name}</h1>
              <p className="mt-1 text-sm text-muted-foreground/70">@{profile.username}</p>
              <span className="mt-3 block h-px w-12 bg-gradient-to-r from-transparent via-brand-violet to-transparent" />

              <p className="mt-4 text-sm font-light leading-relaxed text-foreground/80">{profile.bio}</p>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2">
              {[
                { label: "Followers", value: data.followers },
                { label: "Following", value: data.following },
                { label: "Blocks", value: blocks.length },
              ].map((item) => (
                <div key={item.label} className={`${miniBox} px-2 py-3 text-center`}>
                  <p className="text-sm font-semibold tabular-nums">{item.value}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-muted-foreground/70">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-3">
              <button type="button" className={primaryBtn} onClick={() => setModal("profile")}>
                <Pencil size={15} />
                Edit profile
              </button>
              <button type="button" className={ghostBtn} onClick={share}>
                <Share2 size={15} />
                Share Persona
              </button>
            </div>
          </Card>

          {/* Details */}
          <Card>
            <CardTitle icon={BadgeCheck} title="Details" />
            <ul className="space-y-4">
              {[
                { label: "Email", value: `${profile.username}@ipsum.com`, icon: Mail },
                { label: "Location", value: "Tashkent, UZ", icon: MapPin },
                { label: "Joined", value: "Nov 2026", icon: Calendar },
                { label: "Sign-in", value: "Email", icon: BadgeCheck },
              ].map(({ label, value, icon: Icon }) => (
                <li key={label} className="flex items-center gap-3">
                  <span
                    className={`${miniBox} flex h-9 w-9 shrink-0 items-center justify-center text-brand-violet dark:text-brand-textc`}
                  >
                    <Icon size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground/70">{label}</p>
                    <p className="truncate text-sm font-medium">
                      {label === "Email" && privacy.Email === "Hidden" ? "•••••••@•••••.com" : value}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          {/* Links */}
          <Card>
            <CardTitle
              icon={Link2}
              title="Links"
              action={editLinks ? "Done" : "Edit"}
              active={editLinks}
              onAction={() => setEditLinks((v) => !v)}
            />
            <ul className="space-y-2">
              {links.map((link) => (
                <li key={link.id} className="flex items-center gap-2">
                  <a
                    href={`https://${link.url}`}
                    target="_blank"
                    rel="noreferrer"
                    className={`${miniBox} group flex min-w-0 flex-1 items-center justify-between px-4 py-3 transition-all hover:-translate-y-0.5 hover:bg-brand-violet/10`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{link.label}</p>
                      <p className="truncate text-xs text-muted-foreground/70">{link.url}</p>
                    </div>
                    <ExternalLink
                      size={14}
                      className="shrink-0 text-muted-foreground transition-colors group-hover:text-brand-violet"
                    />
                  </a>
                  {editLinks && (
                    <button
                      type="button"
                      aria-label={`Remove ${link.label}`}
                      onClick={() => removeLink(link.id)}
                      className="shrink-0 cursor-pointer rounded-lg p-2 text-brand-rose transition-colors hover:bg-brand-rose/10"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </li>
              ))}
              {links.length === 0 && (
                <li className="py-2 text-center text-xs text-muted-foreground/70">No links yet</li>
              )}
            </ul>

            {editLinks && (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  addLink()
                }}
                className="mt-4 space-y-2"
              >
                <input
                  className={inputCls}
                  placeholder="Label (e.g. GitHub)"
                  value={linkDraft.label}
                  onChange={(e) => setLinkDraft((d) => ({ ...d, label: e.target.value }))}
                />
                <input
                  className={inputCls}
                  placeholder="github.com/username"
                  value={linkDraft.url}
                  onChange={(e) => setLinkDraft((d) => ({ ...d, url: e.target.value }))}
                />
                <button type="submit" className={ghostBtn}>
                  <Plus size={15} />
                  Add link
                </button>
              </form>
            )}
          </Card>
        </aside>

        {/* ================= MAIN COLUMN ================= */}
        <main className="space-y-6 lg:col-span-8 xl:col-span-9">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {stats.map((s) => (
              <StatCard key={s.label} {...s} />
            ))}
          </div>

          {/* Traits + Interests */}
          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <CardTitle icon={Sparkles} title="Personality traits" action="Retake" onAction={retakeQuiz} />
              <div className="space-y-4">
                {traits.map((trait) => (
                  <div key={trait.label}>
                    <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                      <span>{trait.label}</span>
                      <span className="tabular-nums text-brand-blue dark:text-brand-cyan">{trait.value}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-brand-violet/10 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-rose via-brand-violet to-brand-blue transition-[width] duration-1000 ease-out"
                        style={{ width: `${mounted ? trait.value : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardTitle
                icon={Heart}
                title="Interests"
                action={editInterests ? "Done" : "Edit"}
                active={editInterests}
                onAction={() => setEditInterests((v) => !v)}
              />
              <div className="flex flex-wrap gap-2">
                {interests.map((tag) => (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => editInterests && removeInterest(tag)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all hover:-translate-y-0.5 ${
                      editInterests
                        ? "cursor-pointer border-brand-rose/40 bg-brand-rose/5 hover:bg-brand-rose/10"
                        : "cursor-default border-brand-violet/25 bg-brand-violet/5 hover:border-brand-violet/60 hover:bg-brand-violet/10 dark:border-white/15 dark:bg-white/5"
                    }`}
                  >
                    {tag}
                    {editInterests && <X size={11} className="text-brand-rose" />}
                  </button>
                ))}

                {addingInterest ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      addInterest()
                    }}
                    className="inline-flex items-center gap-1"
                  >
                    <input
                      autoFocus
                      value={interestDraft}
                      onChange={(e) => setInterestDraft(e.target.value)}
                      onBlur={() => !interestDraft.trim() && setAddingInterest(false)}
                      maxLength={24}
                      placeholder="New interest"
                      className="w-32 rounded-full border border-brand-violet/40 bg-brand-violet/5 px-3.5 py-1.5 text-xs outline-none focus:border-brand-violet dark:bg-white/5"
                    />
                    <button
                      type="submit"
                      aria-label="Add interest"
                      className="cursor-pointer rounded-full bg-brand-violet p-1.5 text-white"
                    >
                      <Check size={12} />
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingInterest(true)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-dashed border-brand-violet/40 px-3.5 py-1.5 text-xs font-medium text-brand-violet transition-colors hover:bg-brand-violet/10 dark:text-brand-textc"
                  >
                    <Plus size={12} />
                    Add
                  </button>
                )}
              </div>

              <div className={`${miniBox} mt-6 flex items-center gap-3 p-4`}>
                <Avatar initial="★" size="h-10 w-10" />
                <div>
                  <p className="text-sm font-semibold">Dominant type: {DOMINANT[topTrait.label]}</p>
                  <p className="text-xs text-muted-foreground/70">
                    Strongest trait: {topTrait.label} ({topTrait.value}%)
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Matches + Activity */}
          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <CardTitle
                icon={Users}
                title="Top matches"
                action={showAllMatches ? "Show less" : "View all"}
                onAction={() => setShowAllMatches((v) => !v)}
              />
              <div className="mb-4 flex gap-2">
                {["all", "online"].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setMatchFilter(f)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-widest transition-colors ${
                      matchFilter === f
                        ? "bg-gradient-to-r from-brand-rose via-brand-violet to-brand-blue text-white"
                        : "bg-brand-violet/10 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <ul className="space-y-3">
                {visibleMatches.map((m) => (
                  <li
                    key={m.name}
                    className={`${miniBox} flex items-center gap-3 px-4 py-3 transition-all hover:-translate-y-0.5 hover:bg-brand-violet/10`}
                  >
                    <Avatar initial={m.name[0]} online={m.online} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{m.name}</p>
                      <p className="truncate text-xs text-muted-foreground/70">{m.shared}</p>
                    </div>
                    <span className="rounded-full bg-gradient-to-r from-brand-rose/15 via-brand-violet/15 to-brand-blue/15 px-2.5 py-1 text-xs font-semibold text-brand-violet dark:text-brand-textc">
                      {m.resonance}%
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleMatch(m.name)}
                      aria-label={m.connected ? `Disconnect ${m.name}` : `Connect ${m.name}`}
                      className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full p-2 transition-all active:scale-90 ${
                        m.connected
                          ? "bg-brand-rose/15 text-brand-rose"
                          : "bg-brand-violet/10 text-muted-foreground hover:text-brand-violet"
                      }`}
                    >
                      <Heart size={14} className={m.connected ? "fill-current" : ""} />
                    </button>
                  </li>
                ))}
                {visibleMatches.length === 0 && (
                  <li className="py-6 text-center text-xs text-muted-foreground/70">Nobody is online right now</li>
                )}
              </ul>
            </Card>

            <Card>
              <CardTitle icon={Activity} title="Recent activity" />
              <ul className="relative space-y-5 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-gradient-to-b before:from-brand-violet/50 before:to-transparent">
                {activity.map(({ id, title, at, type }) => {
                  const Icon = ACT_ICONS[type] || Sparkles
                  return (
                    <li key={id} className="relative flex items-start gap-4">
                      <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand-violet/30 bg-white text-brand-violet dark:bg-[#0a0828] dark:text-brand-textc">
                        <Icon size={13} />
                      </span>
                      <div className="min-w-0 pt-0.5">
                        <p className="text-sm font-medium leading-snug">{title}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground/70">
                          <Clock size={10} />
                          {ready ? timeAgo(at, now) : "…"}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </Card>
          </div>

          {/* Blocks */}
          <Card>
            <CardTitle icon={Quote} title="Blocks" action="Add block" onAction={() => setModal({ block: null })} />
            {blocks.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground/70">
                No blocks yet. Add your first one.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {blocks.map((b) => {
                  const { icon: Icon, tone } = BLOCK_TYPES[b.type]
                  return (
                    <article
                      key={b.id}
                      className={`${miniBox} group flex flex-col gap-3 p-4 transition-all hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(114,9,183,0.2)]`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] ${tone}`}
                        >
                          <Icon size={11} />
                          {b.type}
                        </span>
                        <button
                          type="button"
                          aria-label="Edit"
                          onClick={() => setModal({ block: b })}
                          className="cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <Pencil size={13} />
                        </button>
                      </div>
                      <p className="flex-1 text-sm font-light leading-relaxed">{b.text}</p>
                      {b.type === "Link" && b.url && (
                        <a
                          href={`https://${b.url.replace(/^https?:\/\//, "")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-brand-blue hover:underline dark:text-brand-cyan"
                        >
                          <ExternalLink size={11} />
                          {b.url}
                        </a>
                      )}
                    </article>
                  )
                })}
              </div>
            )}
          </Card>

          {/* Quizzes + Achievements + Privacy */}
          <div className="grid gap-6 xl:grid-cols-3">
            <Card>
              <CardTitle
                icon={Trophy}
                title="Quizzes"
                action={showAllQuizzes ? "Less" : "All"}
                onAction={() => setShowAllQuizzes((v) => !v)}
              />
              <ul className="space-y-4">
                {visibleQuizzes.map((quiz) => (
                  <li key={quiz.id}>
                    <div className="mb-1.5 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{quiz.title}</p>
                        <p className="text-[11px] text-muted-foreground/70">{quiz.date}</p>
                      </div>
                      <span className={`text-sm font-semibold ${gradientText}`}>{quiz.score}%</span>
                    </div>
                    <div className="h-1 overflow-hidden rounded-full bg-brand-violet/10 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-rose via-brand-violet to-brand-blue transition-[width] duration-1000 ease-out"
                        style={{ width: `${mounted ? quiz.score : 0}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={retakeQuiz} className={`${ghostBtn} mt-5`}>
                <Plus size={15} />
                Take a quiz
              </button>
            </Card>

            <Card>
              <CardTitle icon={Award} title="Achievements" />
              <div className="grid grid-cols-3 gap-3">
                {achievements.map(({ label, icon: Icon, unlocked }) => (
                  <div
                    key={label}
                    title={unlocked ? "Unlocked" : "Locked"}
                    className={`${miniBox} flex flex-col items-center gap-2 px-2 py-4 text-center transition-all duration-500 ${
                      unlocked ? "" : "opacity-40"
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-full transition-all duration-500 ${
                        unlocked
                          ? "bg-gradient-to-br from-brand-rose via-brand-violet to-brand-blue text-white shadow-[0_0_20px_rgba(114,9,183,0.4)]"
                          : "bg-brand-violet/10 text-muted-foreground"
                      }`}
                    >
                      {unlocked ? <Icon size={16} /> : <Lock size={14} />}
                    </span>
                    <p className="text-[10px] font-semibold uppercase leading-tight tracking-wider">{label}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-center text-[11px] text-muted-foreground/70">
                {achievements.filter((a) => a.unlocked).length} / {achievements.length} unlocked
              </p>
            </Card>

            <Card>
              <CardTitle icon={Lock} title="Privacy" action="Reset" onAction={resetAll} />
              <ul className="space-y-3">
                {PRIVACY_META.map((meta) => {
                  const Icon = meta.icon
                  return (
                    <li key={meta.label}>
                      <button
                        type="button"
                        onClick={() => cyclePrivacy(meta)}
                        className={`${miniBox} flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left transition-all hover:-translate-y-0.5 hover:bg-brand-violet/10`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon size={15} className="text-brand-violet dark:text-brand-textc" />
                          <span className="text-sm font-medium">{meta.label}</span>
                        </div>
                        <span className="rounded-full bg-brand-blue/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand-blue dark:bg-brand-cyan/10 dark:text-brand-cyan">
                          {privacy[meta.label]}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              <p className="mt-4 text-center text-[11px] text-muted-foreground/70">Tap a row to change it</p>
            </Card>
          </div>
        </main>
      </div>

      {/* Modals */}
      {modal === "profile" && (
        <ProfileModal profile={profile} onClose={() => setModal(null)} onSave={saveProfile} />
      )}
      {modal && modal.block !== undefined && (
        <BlockModal
          block={modal.block}
          onClose={() => setModal(null)}
          onSave={saveBlock}
          onDelete={deleteBlock}
        />
      )}

      {/* Toast */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 animate-in fade-in slide-in-from-bottom-2 rounded-full border border-brand-violet/30 bg-white/90 px-5 py-2.5 text-sm font-medium shadow-[0_10px_40px_rgba(114,9,183,0.3)] backdrop-blur-xl dark:bg-[rgba(10,8,40,0.9)]"
        >
          {toast.msg}
        </div>
      )}
    </div>
  )
}

/* ---------- Modals ---------- */

function ProfileModal({ profile, onClose, onSave }) {
  const [form, setForm] = useState(profile)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <Modal title="Edit profile" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSave(form)
        }}
        className="space-y-4"
      >
        <Field label="Name">
          <input className={inputCls} value={form.name} onChange={set("name")} maxLength={30} autoFocus />
        </Field>
        <Field label="Username">
          <input className={inputCls} value={form.username} onChange={set("username")} maxLength={20} />
        </Field>
        <Field label={`Bio (${form.bio.length}/160)`}>
          <textarea
            className={`${inputCls} min-h-[96px] resize-none`}
            value={form.bio}
            onChange={set("bio")}
            maxLength={160}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button type="button" onClick={onClose} className={ghostBtn}>
            Cancel
          </button>
          <button type="submit" className={primaryBtn}>
            Save
          </button>
        </div>
      </form>
    </Modal>
  )
}

function BlockModal({ block, onClose, onSave, onDelete }) {
  const [form, setForm] = useState({
    type: block?.type || "Quote",
    text: block?.text || "",
    url: block?.url || "",
  })

  return (
    <Modal title={block ? "Edit block" : "Add block"} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSave(form, block)
        }}
        className="space-y-4"
      >
        <div className="flex flex-wrap gap-2">
          {Object.keys(BLOCK_TYPES).map((t) => {
            const Icon = BLOCK_TYPES[t].icon
            const active = form.type === t
            return (
              <button
                key={t}
                type="button"
                onClick={() => setForm((f) => ({ ...f, type: t }))}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest transition-all ${
                  active
                    ? "bg-gradient-to-r from-brand-rose via-brand-violet to-brand-blue text-white"
                    : "bg-brand-violet/10 text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon size={12} />
                {t}
              </button>
            )
          })}
        </div>

        <Field label={`Text (${form.text.length}/120)`}>
          <textarea
            className={`${inputCls} min-h-[88px] resize-none`}
            value={form.text}
            maxLength={120}
            autoFocus
            onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))}
          />
        </Field>

        {form.type === "Link" && (
          <Field label="URL">
            <input
              className={inputCls}
              placeholder="example.com/page"
              value={form.url}
              onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
            />
          </Field>
        )}

        <div className="flex gap-3 pt-1">
          {block && (
            <button
              type="button"
              onClick={() => onDelete(block.id)}
              aria-label="Delete block"
              className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-brand-rose/40 bg-brand-rose/10 px-4 text-brand-rose transition-colors hover:bg-brand-rose/20"
            >
              <Trash2 size={16} />
            </button>
          )}
          <button type="submit" className={primaryBtn}>
            {block ? "Save changes" : "Add block"}
          </button>
        </div>
      </form>
    </Modal>
  )
}