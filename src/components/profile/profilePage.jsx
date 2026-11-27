// ProfilePage.jsx: umumiy holat va handlerlar. Dizayn bo'limlari profile-sections.jsx da.
"use client"

import { useCallback, useEffect, useState } from "react"
import { STORAGE_KEY, makeInitial, uid, usePersisted } from "./profile-lib"
import { Toast } from "./profile-ui"
import { BlocksCard, InterestsCard, PlaylistsCard, ProfileHero } from "./profile-sections"

export default function ProfilePage() {
  const [data, setData] = usePersisted(STORAGE_KEY, makeInitial)
  const [toast, setToast] = useState(null)

  const notify = useCallback((msg) => setToast({ id: uid(), msg }), [])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2400)
    return () => clearTimeout(t)
  }, [toast])

  const { profile, interests, links, blocks, playlists } = data

  /* ----- Profile ----- */
  const saveProfile = useCallback(
    (form) => {
      setData((d) => ({
        ...d,
        profile: {
          ...d.profile,
          name: form.name.trim() || d.profile.name,
          username: form.username.trim().replace(/^@/, "") || d.profile.username,
          email: form.email.trim(),
          location: form.location.trim(),
          bio: form.bio.trim(),
        },
      }))
      notify("Profile saved")
    },
    [setData, notify]
  )

  // kind = "banner" | "avatar"; src = kesilgan data URL yoki "" (o'chirish); colors = banner ranglari
  const changeImage = useCallback(
    (kind, src, colors) => {
      setData((d) => ({
        ...d,
        profile: {
          ...d.profile,
          [kind]: src,
          ...(kind === "banner" ? { bannerColors: src ? colors || null : null } : {}),
        },
      }))
      notify(src ? `${kind === "banner" ? "Banner" : "Avatar"} updated` : "Banner removed")
    },
    [setData, notify]
  )

  const share = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      notify("Link copied to clipboard")
    } catch {
      notify("Couldn't copy the link")
    }
  }, [notify])

  /* ----- Links ----- */
  const addLink = useCallback(
    (label, url) => setData((d) => ({ ...d, links: [...d.links, { id: uid(), label, url }] })),
    [setData]
  )
  const removeLink = useCallback(
    (id) => setData((d) => ({ ...d, links: d.links.filter((l) => l.id !== id) })),
    [setData]
  )

  /* ----- Playlists (maksimum 3) ----- */
  const addPlaylist = useCallback(
    (item) => setData((d) => (d.playlists.length >= 3 ? d : { ...d, playlists: [...d.playlists, item] })),
    [setData]
  )
  const removePlaylist = useCallback(
    (id) => setData((d) => ({ ...d, playlists: d.playlists.filter((p) => p.id !== id) })),
    [setData]
  )

  /* ----- Interests ----- */
  const addInterest = useCallback(
    (tag) => setData((d) => ({ ...d, interests: [...d.interests, tag] })),
    [setData]
  )
  const removeInterest = useCallback(
    (tag) => setData((d) => ({ ...d, interests: d.interests.filter((i) => i !== tag) })),
    [setData]
  )

  /* ----- Blocks ----- */
  const saveBlock = useCallback(
    (form, existing) => {
      const block = {
        id: existing?.id || uid(),
        type: form.type,
        text: form.text.trim(),
        url: form.type === "Link" ? form.url.trim() : "",
      }
      setData((d) => ({
        ...d,
        blocks: existing ? d.blocks.map((b) => (b.id === existing.id ? block : b)) : [...d.blocks, block],
      }))
    },
    [setData]
  )
  const deleteBlock = useCallback(
    (id) => {
      setData((d) => ({ ...d, blocks: d.blocks.filter((b) => b.id !== id) }))
      notify("Block deleted")
    },
    [setData, notify]
  )

  return (
    <div className="min-h-screen bg-background px-4 pb-16 pt-24 text-foreground sm:px-6 lg:px-10">
      <div className="mx-auto w-full max-w-[1500px] space-y-6">
        <ProfileHero
          profile={profile}
          links={links}
          followers={data.followers}
          following={data.following}
          blocksCount={blocks.length}
          onSave={saveProfile}
          onImage={changeImage}
          onShare={share}
          onNotify={notify}
          onAddLink={addLink}
          onRemoveLink={removeLink}
        />

        <PlaylistsCard playlists={playlists} onAdd={addPlaylist} onRemove={removePlaylist} onNotify={notify} />

        <div className="grid gap-6 lg:grid-cols-3">
          <InterestsCard interests={interests} onAdd={addInterest} onRemove={removeInterest} onNotify={notify} />
          <div className="lg:col-span-2">
            <BlocksCard blocks={blocks} onSave={saveBlock} onDelete={deleteBlock} onNotify={notify} />
          </div>
        </div>
      </div>

      <Toast toast={toast} />
    </div>
  )
}
