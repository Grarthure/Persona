// ProfilePage.jsx
"use client"

import { useCallback, useEffect, useState } from "react"
import { doc, updateDoc, serverTimestamp } from "firebase/firestore"
import { ref, uploadString, getDownloadURL, deleteObject } from "firebase/storage"
import { onAuthStateChanged } from "firebase/auth"
import { auth, db, storage } from "@/lib/firebase"
import { uid as makeId } from "./profile-lib"   // ID generator, nomi o'zgardi
import { Toast } from "./profile-ui"
import { BlocksCard, InterestsCard, PlaylistsCard, ProfileHero } from "./profile-sections"
import { useProfile } from "@/hooks/useProfile"
import { useParams } from "next/navigation"

export default function ProfilePage() {
  const { uid: publicId } = useParams()
  const { profile: data, error, loading } = useProfile(publicId)
  const [toast, setToast] = useState(null)
  const [viewerId, setViewerId] = useState(null)

  const userId = data?.id
  const isOwner = viewerId === userId

  // kim kirgan? (faqat egasi tahrirlay olsin)
  useEffect(() => onAuthStateChanged(auth, (u) => setViewerId(u?.uid ?? null)), [])

  const notify = useCallback((msg) => setToast({ id: makeId(), msg }), [])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2400)
    return () => clearTimeout(t)
  }, [toast])

  const links = data?.links ?? []
  const playlists = data?.playlists ?? []
  const interests = data?.interests ?? []
  const blocks = data?.blocks ?? []

  // Firestore'ga yozish uchun bitta umumiy funksiya
  const update = useCallback(
    async (patch) => {
      try {
        await updateDoc(doc(db, "users", userId), { ...patch, updatedAt: serverTimestamp() })
        return true
      } catch {
        notify("Couldn't save. Try again")
        return false
      }
    },
    [userId, notify]
  )

  /* ----- Profile ----- */
  const saveProfile = useCallback(
    async (form) => {
      const ok = await update({
        name: form.name?.trim() || data?.name || "",
        username: form.username?.replace(/^@/, "") || data?.username || "",
        email: form.email,
        location: form.location,
        bio: form.bio,
      })
      if (ok) notify("Profile saved")
    },
    [update, data, notify]
  )

  // kind = "banner" | "avatar"; src = data URL yoki "" (o'chirish)
  const changeImage = useCallback(
    async (kind, src, colors) => {
      const field = `${kind}Url` // avatarUrl | bannerUrl
      try {
        const r = ref(storage, `users/${userId}/${kind}`)
        let patch
        if (src) {
          await uploadString(r, src, "data_url")
          patch = { [field]: await getDownloadURL(r) }
        } else {
          await deleteObject(r).catch(() => { })
          patch = { [field]: "" }
        }
        if (kind === "banner") patch.bannerColors = src ? colors || null : null

        if (await update(patch)) {
          notify(src ? `${kind === "banner" ? "Banner" : "Avatar"} updated` : "Banner removed")
        }
      } catch {
        notify("Image upload failed")
      }
    },
    [userId, update, notify]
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
  const addLink = (label, url) => update({ links: [...links, { id: makeId(), label, url }] })
  const removeLink = (id) => update({ links: links.filter((l) => l.id !== id) })

  /* ----- Playlists (max 3) ----- */
  const addPlaylist = (item) => {
    if (playlists.length >= 3) return
    return update({ playlists: [...playlists, item] })
  }
  const removePlaylist = (id) => update({ playlists: playlists.filter((p) => p.id !== id) })

  /* ----- Interests ----- */
  const addInterest = (tag) => update({ interests: [...interests, tag] })
  const removeInterest = (tag) => update({ interests: interests.filter((i) => i !== tag) })

  /* ----- Blocks ----- */
  const saveBlock = (form, existing) => {
    const block = {
      id: existing?.id || makeId(),
      type: form.type,
      text: form.text.trim(),
      url: form.type === "Link" ? form.url.trim() : "",
    }
    return update({
      blocks: existing ? blocks.map((b) => (b.id === existing.id ? block : b)) : [...blocks, block],
    })
  }
  const deleteBlock = async (id) => {
    if (await update({ blocks: blocks.filter((b) => b.id !== id) })) notify("Block deleted")
  }

  /* ----- Hamma hooklardan KEYIN return ----- */
  if (loading) return <p className="pt-32 text-center text-white">Loading...</p>
  if (error) return <p className="pt-32 text-center text-white">Error: {error.message}</p>
  if (data === false) return <p className="pt-32 text-center text-white">User not found</p>

  // eski komponentlar `avatar` / `banner` kutadi, shuning uchun moslab beramiz
  const profile = { ...data, avatar: data.avatarUrl, banner: data.bannerUrl }

  return (
    <div className="min-h-screen bg-background px-4 pb-16 pt-24 text-foreground sm:px-6 lg:px-10">
      <div className="mx-auto w-full max-w-[1500px] space-y-6">
        <ProfileHero
          profile={profile}
          links={links}
          blocksCount={blocks.length}
          readOnly={!isOwner}
          onSave={saveProfile}
          onImage={changeImage}
          onShare={share}
          onNotify={notify}
          onAddLink={addLink}
          onRemoveLink={removeLink}
        />

        <PlaylistsCard playlists={playlists} readOnly={!isOwner} onAdd={addPlaylist} onRemove={removePlaylist} onNotify={notify} />

        <div className="grid gap-6 lg:grid-cols-3">
          <InterestsCard interests={interests} readOnly={!isOwner} onAdd={addInterest} onRemove={removeInterest} onNotify={notify} />
          <div className="lg:col-span-2">
            <BlocksCard blocks={blocks} readOnly={!isOwner} onSave={saveBlock} onDelete={deleteBlock} onNotify={notify} />
          </div>
        </div>
      </div>

      <Toast toast={toast} />
    </div>
  )
}
