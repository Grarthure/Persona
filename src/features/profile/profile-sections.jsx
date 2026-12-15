// profile-sections.jsx: sahifa bo'limlari.
// Har bir bo'limning mahalliy holati (modal ochiq/yopiq, input matni) o'z ichida turadi:
// modal ochilganda butun sahifa qayta render bo'lmaydi.
"use client"

import { memo, useRef, useState } from "react"
import {
  Calendar, Camera, Check, ExternalLink, Heart, Link2, Mail, MapPin, Move, Music,
  Pencil, Play, Plus, Quote, Share2, Trash2, X,
} from "lucide-react"
import {
  BLOCK_TYPES, extractPalette, getSpotifyMeta, glowBackground, parseSpotifyUrl, resizeImage, uid, useSpotifyMeta,
} from "./profile-lib"
import { Field, Modal, Panel, PanelTitle, ghostBtn, inputCls, miniBox, primaryBtn } from "./profile-ui"
import ImageCropper from "./profile-cropper"


/* ================= HERO: banner + avatar + ma'lumot ================= */

const overlayBtn =
  "inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-black/75"

// Rasm turiga qarab kesish sozlamalari: banner 4:1, avatar 1:1
const CROP = {
  banner: { aspect: 4, outW: 1600, round: false, title: "Position banner" },
  avatar: { aspect: 1, outW: 360, round: true, title: "Position avatar" },
}

export const ProfileHero = memo(function ProfileHero({
  profile, links, followers = 0, following = 0, blocksCount,
  onSave, onImage, onShare, onNotify, onAddLink, onRemoveLink,
}) {
  const [editing, setEditing] = useState(false)
  const [linksOpen, setLinksOpen] = useState(false)
  const [crop, setCrop] = useState(null)
  const bannerInput = useRef(null)
  const avatarInput = useRef(null)

  const pick = (kind) => async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    if (!file.type.startsWith("image/")) return onNotify("Please choose an image file")
    try {
      setCrop({ kind, src: await resizeImage(file, 2400, 0.9) })
    } catch {
      onNotify("Couldn't read that image")
    }
  }

  const saveCrop = (dataUrl) => {
    if (!crop) return
    onImage(crop.kind, dataUrl)
    setCrop(null)
  }

  const cfg = crop && CROP[crop.kind]

  return (
    <div className="relative isolate">
      {/* GLOW: bbannerning xira nusxasi, rasm o'zgarsa rang ham o'zgaradi */}
      {profile.banner && (
        <img
          src={profile.banner}
          alt=""
          aria-hidden
          className="pointer-events-none absolute -bottom-6 left-6 -z-10 h-3/4 w-[calc(100%-3rem)] object-cover opacity-50 blur-3xl transition-all duration-700"
        />
      )}

      <section className="overflow-hidden rounded-2xl border border-brand-violet/20 bg-white dark:border-white/10 dark:bg-[#0a0828]">
        {/* Banner */}
        <div className="relative aspect-5/2 max-h-85 w-full bg-linear-to-br from-brand-violet via-brand-blue to-brand-rose sm:aspect-4/1">
          {profile.banner && <img src={profile.banner} alt="" className="h-full w-full object-cover" />}

          {/* pastki qattiq chiziqni yo'qotadi */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-white to-transparent dark:from-[#0a0828]" />

          {profile.uploadingBanner && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/55 backdrop-blur-xs">
              <div className="h-10 w-10 animate-spin rounded-full border-3 border-white/25 border-t-white" />
            </div>
          )}

          <div className="absolute right-3 top-3 z-10 flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => bannerInput.current?.click()} className={overlayBtn}>
              <Camera size={14} />
              {profile.banner ? "Change" : "Add banner"}
            </button>
            {profile.banner && (
              <>
                <button type="button" onClick={() => setCrop({ kind: "banner", src: profile.banner })} className={overlayBtn}>
                  <Move size={14} />
                  Adjust
                </button>
                <button type="button" aria-label="Remove banner" onClick={() => onImage("banner", "")} className={overlayBtn}>
                  <Trash2 size={14} />
                </button>
              </>
            )}
          </div>
          <input ref={bannerInput} type="file" accept="image/*" hidden onChange={pick("banner")} />
        </div>

        {/* Ma'lumotlar */}
        <div className="px-5 pb-7 sm:px-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:gap-8">
            {/* Avatar */}
            <div className="-mt-14 shrink-0 sm:-mt-24">
              <button
                type="button"
                aria-label="Change avatar"
                onClick={() => avatarInput.current?.click()}
                className="group relative z-10 block h-28 w-28 cursor-pointer overflow-hidden rounded-full border-4 border-white bg-linear-to-br from-brand-rose via-brand-violet to-brand-blue dark:border-[#0a0828] sm:h-40 sm:w-40"
              >
                {profile.avatar ? (
                  <img src={profile.avatar} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center font-saira-stencil text-5xl text-white sm:text-6xl">
                    {(profile.name?.[0] || "?").toUpperCase()}
                  </span>
                )}
                {profile.uploadingAvatar && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/55">
                    <div className="h-8 w-8 animate-spin rounded-full border-3 border-white/25 border-t-white" />
                  </div>
                )}
                <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <Camera size={22} />
                </span>
              </button>
              <input ref={avatarInput} type="file" accept="image/*" hidden onChange={pick("avatar")} />
            </div>

            <div className="min-w-0 flex-1 sm:pt-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h1 className="truncate text-2xl font-semibold tracking-wide sm:text-3xl">{profile.name}</h1>
                  <p className="text-sm text-muted-foreground">@{profile.username}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" className={primaryBtn} onClick={() => setEditing(true)}>
                    <Pencil size={15} />
                    Edit profile
                  </button>
                  <button type="button" className={ghostBtn} onClick={onShare} aria-label="Share profile">
                    <Share2 size={15} />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
                {profile.email && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail size={13} />
                    {profile.email}
                  </span>
                )}
                {profile.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={13} />
                    {profile.location}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={13} />
                  Joined {profile.joined}
                </span>
              </div>

              {profile.bio && (
                <p className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-relaxed text-foreground/80">
                  {profile.bio}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {links.map((l) => (
                  <a
                    key={l.id}
                    href={`https://${l.url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-violet/25 bg-white/60 px-3.5 py-1.5 text-xs font-medium transition-colors hover:bg-brand-violet/10 dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10"
                  >
                    <Link2 size={12} className="text-brand-violet dark:text-brand-textc" />
                    {l.label}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => setLinksOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-dashed border-brand-violet/40 px-3.5 py-1.5 text-xs font-medium text-brand-violet transition-colors hover:bg-brand-violet/10 dark:text-brand-textc"
                >
                  <Plus size={12} />
                  {links.length ? "Edit links" : "Add link"}
                </button>
              </div>

              <div className="mt-5 flex gap-6 text-sm">
                {[
                  [followers, "Followers"],
                  [following, "Following"],
                  [blocksCount, "Blocks"],
                ].map(([n, label]) => (
                  <span key={label}>
                    <b className="font-semibold tabular-nums">{n}</b>{" "}
                    <span className="text-muted-foreground">{label}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {editing && <EditProfileModal profile={profile} onClose={() => setEditing(false)} onSave={onSave} />}
        {linksOpen && (
          <LinksModal links={links} onAdd={onAddLink} onRemove={onRemoveLink} onNotify={onNotify} onClose={() => setLinksOpen(false)} />
        )}
        {crop && (
          <Modal title={cfg.title} onClose={() => setCrop(null)} wide={!cfg.round}>
            <ImageCropper
              src={crop.src}
              aspect={cfg.aspect}
              outW={cfg.outW}
              round={cfg.round}
              onCancel={() => setCrop(null)}
              onSave={saveCrop}
            />
          </Modal>
        )}
      </section>
    </div>
  )
})

function EditProfileModal({ profile, onClose, onSave }) {
  const [form, setForm] = useState({
    name: profile.name,
    username: profile.username,
    email: profile.email,
    location: profile.location,
    bio: profile.bio,
  })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <Modal title="Edit profile" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSave(form)
          onClose()
        }}
        className="space-y-4"
      >
        <Field label="Nickname">
          <input className={inputCls} value={form.name} onChange={set("name")} maxLength={30} autoFocus />
        </Field>
        <Field label="Username">
          <input className={inputCls} value={form.username} onChange={set("username")} maxLength={20} />
        </Field>
        <Field label="Email">
          <input type="email" className={inputCls} value={form.email} onChange={set("email")} />
        </Field>
        <Field label="Location">
          <input className={inputCls} value={form.location} onChange={set("location")} maxLength={40} />
        </Field>
        <Field label={`Bio (${form.bio.length}/160)`}>
          <textarea className={`${inputCls} min-h-24 resize-none`} value={form.bio} onChange={set("bio")} maxLength={160} />
        </Field>
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button type="button" onClick={onClose} className={`${ghostBtn} w-full`}>
            Cancel
          </button>
          <button type="submit" className={`${primaryBtn} w-full`}>
            Save
          </button>
        </div>
      </form>
    </Modal>
  )
}

function LinksModal({ links, onAdd, onRemove, onNotify, onClose }) {
  const [draft, setDraft] = useState({ label: "", url: "" })

  const submit = (e) => {
    e.preventDefault()
    const label = draft.label.trim()
    const url = draft.url.trim().replace(/^https?:\/\//, "")
    if (!label || !url) return onNotify("Fill in both label and URL")
    onAdd(label, url)
    setDraft({ label: "", url: "" })
  }

  return (
    <Modal title="Links" onClose={onClose}>
      <ul className="mb-5 space-y-2">
        {links.map((l) => (
          <li key={l.id} className={`${miniBox} flex items-center justify-between gap-3 px-4 py-2.5`}>
            <div className="min-w-0">
              <p className="text-sm font-medium">{l.label}</p>
              <p className="truncate text-xs text-muted-foreground/70">{l.url}</p>
            </div>
            <button
              type="button"
              aria-label={`Remove ${l.label}`}
              onClick={() => onRemove(l.id)}
              className="shrink-0 cursor-pointer rounded-lg p-2 text-brand-rose transition-colors hover:bg-brand-rose/10"
            >
              <Trash2 size={15} />
            </button>
          </li>
        ))}
        {links.length === 0 && <li className="py-2 text-center text-xs text-muted-foreground/70">No links yet</li>}
      </ul>

      <form onSubmit={submit} className="space-y-2">
        <input
          className={inputCls}
          placeholder="Label (e.g. GitHub)"
          value={draft.label}
          onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))}
        />
        <input
          className={inputCls}
          placeholder="github.com/username"
          value={draft.url}
          onChange={(e) => setDraft((d) => ({ ...d, url: e.target.value }))}
        />
        <button type="submit" className={`${ghostBtn} w-full`}>
          <Plus size={15} />
          Add link
        </button>
      </form>
    </Modal>
  )
}

/* ================= SPOTIFY PLAYLISTS ================= */

function PlaylistCard({ item, editing, onRemove }) {
  const meta = useSpotifyMeta(item.url)
  const kindLabel = item.kind[0].toUpperCase() + item.kind.slice(1)

  return (
    <div className="relative">
      <a
        href={item.url}
        target="_blank"
        rel="noreferrer"
        className="group relative flex items-center gap-4 rounded-xl border border-brand-violet/20 bg-brand-violet/5 p-3 pr-14 transition-colors hover:bg-brand-violet/10 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
      >
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-linear-to-br from-[#1DB954] to-[#0b5d29]">
          {meta?.cover && <img src={meta.cover} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />}
        </div>
        <div className="min-w-0">
          <p className="line-clamp-2 text-sm font-semibold leading-snug">{meta?.title || item.title}</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Music size={12} className="text-[#1DB954]" />
            {kindLabel} · Spotify
          </p>
        </div>
        <span className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#1DB954] text-black opacity-0 transition-opacity group-hover:opacity-100">
          <Play size={15} className="fill-current" />
        </span>
      </a>
      {editing && (
        <button
          type="button"
          aria-label={`Remove ${item.title}`}
          onClick={() => onRemove(item.id)}
          className="absolute -right-2 -top-2 cursor-pointer rounded-full bg-brand-rose p-1.5 text-white"
        >
          <X size={12} />
        </button>
      )}
    </div>
  )
}

export const PlaylistsCard = memo(function PlaylistsCard({ playlists, onAdd, onRemove, onNotify }) {
  const [editing, setEditing] = useState(false)
  const [adding, setAdding] = useState(false)

  return (
    <Panel>
      <PanelTitle
        icon={Music}
        title="Playlists"
        action={editing ? "Done" : "Edit"}
        active={editing}
        onAction={() => setEditing((v) => !v)}
      />
      <div className="grid gap-4 md:grid-cols-3">
        {playlists.map((p) => (
          <PlaylistCard key={p.id} item={p} editing={editing} onRemove={onRemove} />
        ))}
        {playlists.length < 3 && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex min-h-26 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-brand-violet/40 text-sm font-medium text-brand-violet transition-colors hover:bg-brand-violet/10 dark:text-brand-textc"
          >
            <Plus size={16} />
            Add playlist
          </button>
        )}
      </div>
      {adding && (
        <AddPlaylistModal playlists={playlists} onAdd={onAdd} onNotify={onNotify} onClose={() => setAdding(false)} />
      )}
    </Panel>
  )
})

function AddPlaylistModal({ playlists, onAdd, onNotify, onClose }) {
  const [value, setValue] = useState("")
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const parsed = parseSpotifyUrl(value)
    if (!parsed) return onNotify("Paste a Spotify link, e.g. open.spotify.com/playlist/...")
    if (playlists.some((p) => p.url === parsed.url)) return onNotify("Already added")
    setBusy(true)
    const meta = await getSpotifyMeta(parsed.url) // CORS ruxsat bermasa null: sarlavha umumiy bo'ladi
    onAdd({ id: uid(), kind: parsed.kind, url: parsed.url, title: meta?.title || `Spotify ${parsed.kind}` })
    onClose()
  }

  return (
    <Modal title="Add Spotify playlist" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Spotify link">
          <input
            className={inputCls}
            placeholder="https://open.spotify.com/playlist/..."
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoFocus
          />
        </Field>
        <p className="text-xs text-muted-foreground">
          Spotify'da playlist → ⋯ → Share → Copy link.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={onClose} className={`${ghostBtn} w-full`}>
            Cancel
          </button>
          <button type="submit" disabled={busy} className={`${primaryBtn} w-full disabled:opacity-60`}>
            {busy ? "Adding…" : "Add"}
          </button>
        </div>
      </form>
    </Modal>
  )
}

/* ================= INTERESTS ================= */

export const InterestsCard = memo(function InterestsCard({ interests, onAdd, onRemove, onNotify }) {
  const [editing, setEditing] = useState(false)
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState("")

  const submit = (e) => {
    e.preventDefault()
    const tag = draft.trim()
    if (!tag) return setAdding(false)
    if (interests.some((i) => i.toLowerCase() === tag.toLowerCase())) return onNotify("Already in your interests")
    onAdd(tag)
    setDraft("")
    setAdding(false)
  }

  return (
    <Panel>
      <PanelTitle
        icon={Heart}
        title="Interests"
        action={editing ? "Done" : "Edit"}
        active={editing}
        onAction={() => setEditing((v) => !v)}
      />
      <div className="flex flex-wrap gap-2">
        {interests.map((tag) => (
          <button
            type="button"
            key={tag}
            onClick={() => editing && onRemove(tag)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${editing
                ? "cursor-pointer border-brand-rose/40 bg-brand-rose/5 hover:bg-brand-rose/10"
                : "cursor-default border-brand-violet/25 bg-brand-violet/5 dark:border-white/15 dark:bg-white/5"
              }`}
          >
            {tag}
            {editing && <X size={11} className="text-brand-rose" />}
          </button>
        ))}

        {adding ? (
          <form onSubmit={submit} className="inline-flex items-center gap-1">
            <input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={() => !draft.trim() && setAdding(false)}
              maxLength={24}
              placeholder="New interest"
              className="w-32 rounded-full border border-brand-violet/40 bg-brand-violet/5 px-3.5 py-1.5 text-xs outline-none focus:border-brand-violet dark:bg-white/5"
            />
            <button type="submit" aria-label="Add interest" className="cursor-pointer rounded-full bg-brand-violet p-1.5 text-white">
              <Check size={12} />
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-dashed border-brand-violet/40 px-3.5 py-1.5 text-xs font-medium text-brand-violet transition-colors hover:bg-brand-violet/10 dark:text-brand-textc"
          >
            <Plus size={12} />
            Add
          </button>
        )}
      </div>
    </Panel>
  )
})

/* ================= BLOCKS ================= */

export const BlocksCard = memo(function BlocksCard({ blocks, onSave, onDelete, onNotify }) {
  // undefined = yopiq, null = yangi block, obj = tahrirlash
  const [modal, setModal] = useState(undefined)

  return (
    <Panel>
      <PanelTitle icon={Quote} title="Blocks" action="Add block" onAction={() => setModal(null)} />
      {blocks.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground/70">No blocks yet. Add your first one.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {blocks.map((b) => {
            const { icon: Icon, tone } = BLOCK_TYPES[b.type]
            return (
              <article key={b.id} className={`${miniBox} flex flex-col gap-3 p-4`}>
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
                    onClick={() => setModal(b)}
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

      {modal !== undefined && (
        <BlockModal
          block={modal}
          onClose={() => setModal(undefined)}
          onNotify={onNotify}
          onSave={(form, existing) => {
            onSave(form, existing)
            setModal(undefined)
          }}
          onDelete={(id) => {
            onDelete(id)
            setModal(undefined)
          }}
        />
      )}
    </Panel>
  )
})

function BlockModal({ block, onClose, onSave, onDelete, onNotify }) {
  const [form, setForm] = useState({ type: block?.type || "Quote", text: block?.text || "", url: block?.url || "" })

  return (
    <Modal title={block ? "Edit block" : "Add block"} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!form.text.trim()) return onNotify("Write something first")
          onSave(form, block)
        }}
        className="space-y-4"
      >
        <div className="flex flex-wrap gap-2">
          {Object.entries(BLOCK_TYPES).map(([t, { icon: Icon }]) => (
            <button
              key={t}
              type="button"
              onClick={() => setForm((f) => ({ ...f, type: t }))}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest transition-colors ${form.type === t
                  ? "bg-linear-to-r from-brand-rose via-brand-violet to-brand-blue text-white"
                  : "bg-brand-violet/10 text-muted-foreground hover:text-foreground"
                }`}
            >
              <Icon size={12} />
              {t}
            </button>
          ))}
        </div>

        <Field label={`Text (${form.text.length}/120)`}>
          <textarea
            className={`${inputCls} min-h-22 resize-none`}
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
          <button type="submit" className={`${primaryBtn} flex-1`}>
            {block ? "Save changes" : "Add block"}
          </button>
        </div>
      </form>
    </Modal>
  )
}
