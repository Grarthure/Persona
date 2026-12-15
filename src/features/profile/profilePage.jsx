"use client"

import { useCallback, useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { uid as makeId } from "./profile-lib"
import { Toast } from "./profile-ui"
import { BlocksCard, InterestsCard, PlaylistsCard, ProfileHero } from "./profile-sections"
import { useProfile } from "@/hooks/useProfile"
import { useParams } from "next/navigation"
import { Skeleton } from "@/components/ui/skeleton"

export default function ProfilePage() {
  const { uid: publicId } = useParams()
  const { profile: data, error, loading } = useProfile(publicId)

  // Local state override for immediate optimistic UI update when changing avatar/banner
  const [localAvatar, setLocalAvatar] = useState(() => {
    if (typeof window !== "undefined") return localStorage.getItem(`profile_avatar_${publicId}`)
    return null
  })
  const [localBanner, setLocalBanner] = useState(() => {
    if (typeof window !== "undefined") return localStorage.getItem(`profile_banner_${publicId}`)
    return null
  })
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [uploadingBanner, setUploadingBanner] = useState(false)

  const [toast, setToast] = useState(null)
  const [viewerId, setViewerId] = useState(null)

  const userId = data?.id
  const isOwner = viewerId === userId

  // Agar bazadan data kelsa, local state'larni o'sha bazadagi rasm bilan sinxronlaymiz
  useEffect(() => {
    if (data) {
      if (data.avatar_url && localAvatar !== data.avatar_url) {
        setLocalAvatar(data.avatar_url)
        localStorage.setItem(`profile_avatar_${publicId}`, data.avatar_url)
      }
      if (data.banner_url && localBanner !== data.banner_url) {
        setLocalBanner(data.banner_url)
        localStorage.setItem(`profile_banner_${publicId}`, data.banner_url)
      }
    }
  }, [data, publicId])
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setViewerId(session?.user?.id ?? null)
    })

    return () => {
      subscription?.unsubscribe()
    }
  }, [])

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

  // Supabase database update helper
  const update = useCallback(
    async (patch) => {
      try {
        console.log("Updating profile public_id:", publicId, "with patch:", patch)
        const { data: updatedData, error: updateError } = await supabase
          .from("profiles")
          .update({ ...patch, updated_at: new Date().toISOString() })
          .eq("public_id", publicId)
          .select()

        console.log("Update response:", { updatedData, updateError })
        if (updateError) {
          console.error("Supabase update error details:", JSON.stringify(updateError, null, 2))
          throw updateError
        }
        return true
      } catch (err) {
        console.error("Update error object:", err)
        notify(`Couldn't save: ${err.message || err.error_description || JSON.stringify(err)}`)
        return false
      }
    },
    [publicId, notify]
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
      const field = kind === "banner" ? "banner_url" : "avatar_url"
      const bucketName = kind === "banner" ? "Banners" : "Avatars"

      // Set loading state
      if (kind === "avatar") setUploadingAvatar(true)
      if (kind === "banner") setUploadingBanner(true)

      // Optimistic instant UI update + localStorage persistence
      if (kind === "avatar") {
        setLocalAvatar(src || "")
        if (src) localStorage.setItem(`profile_avatar_${publicId}`, src)
        else localStorage.removeItem(`profile_avatar_${publicId}`)
      }
      if (kind === "banner") {
        setLocalBanner(src || "")
        if (src) localStorage.setItem(`profile_banner_${publicId}`, src)
        else localStorage.removeItem(`profile_banner_${publicId}`)
      }

      try {
        let publicUrl = ""
        if (src) {
          // Convert base64 data_url to Blob/File for Supabase storage upload
          const res = await fetch(src)
          const blob = await res.blob()
          const filePath = `${data?.id || userId}/${kind}_${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`

          const { error: uploadError } = await supabase.storage
            .from(bucketName)
            .upload(filePath, blob, { upsert: true, contentType: "image/jpeg" })

          if (uploadError) throw uploadError

          const { data: publicData } = supabase.storage
            .from(bucketName)
            .getPublicUrl(filePath)

          // Add cache-busting timestamp parameter so browser immediately refetches new image
          publicUrl = `${publicData.publicUrl}?t=${Date.now()}`

          // Preload image into browser memory cache immediately so first refresh is instant
          const img = new Image()
          img.src = publicUrl
        }

        let patch = { [field]: publicUrl }

        if (await update(patch)) {
          notify(src ? `${kind === "banner" ? "Banner" : "Avatar"} updated` : `${kind === "banner" ? "Banner" : "Avatar"} removed`)
          // Update localStorage with final publicUrl so subsequent reloads have the exact Supabase URL immediately
          if (src) {
            if (kind === "avatar") localStorage.setItem(`profile_avatar_${publicId}`, publicUrl)
            if (kind === "banner") localStorage.setItem(`profile_banner_${publicId}`, publicUrl)
          }
        } else {
          // Rollback local state if update failed
          if (kind === "avatar") {
            setLocalAvatar(null)
            localStorage.removeItem(`profile_avatar_${publicId}`)
          }
          if (kind === "banner") {
            setLocalBanner(null)
            localStorage.removeItem(`profile_banner_${publicId}`)
          }
        }
      } catch (err) {
        console.error("Image upload failed:", err)
        notify("Image upload failed")
        if (kind === "avatar") setLocalAvatar(null)
        if (kind === "banner") setLocalBanner(null)
      } finally {
        if (kind === "avatar") setUploadingAvatar(false)
        if (kind === "banner") setUploadingBanner(false)
      }
    },
    [userId, update, notify, data]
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
  if (loading) {
    return (
      <div className="min-h-screen bg-background px-4 pb-16 pt-24 text-foreground sm:px-6 lg:px-10">
        <div className="mx-auto w-full max-w-375 space-y-6">
          {/* Hero Banner & Avatar Skeleton matching ProfileHero exact dimensions */}
          <div className="overflow-hidden rounded-2xl border border-brand-violet/20 bg-white dark:border-white/10 dark:bg-[#0a0828] shadow-xl">
            <Skeleton className="aspect-5/2 max-h-85 w-full rounded-none sm:aspect-4/1 bg-muted/40" />
            <div className="px-5 pb-7 sm:px-10">
              <div className="flex flex-col gap-4 sm:flex-row sm:gap-8">
                <div className="-mt-14 shrink-0 sm:-mt-24">
                  <Skeleton className="h-28 w-28 rounded-full border-4 border-white dark:border-[#0a0828] sm:h-40 sm:w-40" />
                </div>
                <div className="min-w-0 flex-1 sm:pt-5 space-y-3">
                  <Skeleton className="h-8 w-56 rounded-lg" />
                  <Skeleton className="h-4 w-36 rounded-md" />
                  <Skeleton className="h-14 w-full rounded-xl mt-4" />
                </div>
              </div>
            </div>
          </div>

          {/* Playlists Skeleton */}
          <div className="rounded-2xl border border-brand-violet/20 bg-white dark:border-white/10 dark:bg-[#0a0828] p-6 shadow-xl space-y-4">
            <Skeleton className="h-6 w-36 rounded-md" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Skeleton className="h-36 rounded-xl" />
              <Skeleton className="h-36 rounded-xl" />
              <Skeleton className="h-36 rounded-xl" />
            </div>
          </div>

          {/* Interests & Blocks Grid Skeleton */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-brand-violet/20 bg-white dark:border-white/10 dark:bg-[#0a0828] p-6 shadow-xl space-y-4">
              <Skeleton className="h-6 w-28 rounded-md" />
              <div className="flex flex-wrap gap-2">
                <Skeleton className="h-9 w-20 rounded-full" />
                <Skeleton className="h-9 w-24 rounded-full" />
                <Skeleton className="h-9 w-16 rounded-full" />
                <Skeleton className="h-9 w-28 rounded-full" />
                <Skeleton className="h-9 w-22 rounded-full" />
              </div>
            </div>
            <div className="lg:col-span-2 rounded-2xl border border-brand-violet/20 bg-white dark:border-white/10 dark:bg-[#0a0828] p-6 shadow-xl space-y-4">
              <Skeleton className="h-6 w-36 rounded-md" />
              <Skeleton className="h-44 w-full rounded-xl" />
              <Skeleton className="h-44 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (error) return <p className="pt-32 text-center text-white">Error: {error.message}</p>
  if (data === false) return <p className="pt-32 text-center text-white">User not found</p>

  // eski komponentlar `avatar` / `banner` kutadi, shuning uchun moslab beramiz
  // Use local state if recently changed for instant UI update without waiting for database realtime propagation
  const profile = {
    ...data,
    avatar: localAvatar !== null ? localAvatar : data.avatar_url,
    banner: localBanner !== null ? localBanner : data.banner_url,
    uploadingAvatar,
    uploadingBanner,
  }

  return (
    <div className="min-h-screen bg-background px-4 pb-16 pt-24 text-foreground sm:px-6 lg:px-10">
      <div className="mx-auto w-full max-w-375 space-y-6">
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
