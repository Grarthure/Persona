// profile-lib.js: konstantalar, boshlang'ich ma'lumot, rasm va Spotify yordamchilari, hooklar
import { useEffect, useState } from "react"
import { Heart, Link2, Quote, Sparkles } from "lucide-react"

// v3: ma'lumot shakli o'zgargani uchun kalit yangilandi (eski localStorage bilan to'qnashmasin)
export const STORAGE_KEY = "persona:profile:v3"
// useEffect(() => {
//     try {
//       const raw = localStorage.getItem(key)
  
//       if (raw) {
//         setValue(normalizeProfileData(JSON.parse(raw)))
//       }
//     } catch {
//       setValue(makeInitialValue())
//     }
  
//     setReady(true)
//   }, [key])
export const uid = () => Math.random().toString(36).slice(2, 9)
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

export const BLOCK_TYPES = {
    Quote: { icon: Quote, tone: "bg-brand-violet/10 text-brand-violet dark:bg-brand-violet/25 dark:text-brand-textc" },
    Trait: { icon: Sparkles, tone: "bg-brand-cyan/15 text-brand-blue dark:bg-brand-cyan/15 dark:text-brand-cyan" },
    Favorite: { icon: Heart, tone: "bg-brand-rose/10 text-brand-rose dark:bg-brand-rose/20" },
    Link: { icon: Link2, tone: "bg-brand-blue/10 text-brand-blue dark:bg-brand-blue/25 dark:text-brand-cyan" },
}

export const makeInitial = () => ({
    profile: {
        name: "Lorem Ipsum", // nickname
        username: "loremipsum",
        email: "lorem@gmail.com", // Firebase'da: auth.currentUser.email
        location: "Tashkent, UZ",
        joined: "Nov 2026",
        bio: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.",
        banner: "", // kesilgan rasm (data URL yoki Storage URL)
        bannerColors: null, // bannerdan olingan 3 ta rang [[h,s,l] x3]: fon yorug'ligi uchun
        avatar: "",
    },
    followers: 248,
    following: 130,
    interests: ["Lo-fi", "Cyberpunk", "Slice of life", "Indie games", "Night walks", "Sci-fi", "Jazz", "Photography", "Minimalism", "Coffee"],
    links: [
        { id: uid(), label: "Portfolio", url: "example.com" },
        { id: uid(), label: "Playlist", url: "spotify.com/lorem" },
        { id: uid(), label: "Anime list", url: "myanimelist.net/lorem" },
    ],
    // Namuna playlistlar: o'zingizniki bilan almashtiring
    playlists: [
        { id: uid(), kind: "playlist", url: "https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M", title: "Today's Top Hits" },
        { id: uid(), kind: "playlist", url: "https://open.spotify.com/playlist/37i9dQZF1DX0XUsuxWHRQd", title: "RapCaviar" },
        { id: uid(), kind: "playlist", url: "https://open.spotify.com/playlist/37i9dQZF1DWWQRwui0ExPn", title: "lofi beats" },
    ],
    blocks: [
        { id: uid(), type: "Quote", text: "\u201CLorem ipsum dolor sit amet, consectetur adipiscing elit.\u201D", url: "" },
        { id: uid(), type: "Trait", text: "Sed do eiusmod tempor incididunt ut labore.", url: "" },
        { id: uid(), type: "Favorite", text: "Ut enim ad minim veniam, quis nostrud.", url: "" },
        { id: uid(), type: "Link", text: "Duis aute irure dolor in reprehenderit.", url: "example.com/lorem" },
    ],
})

/* ---------- Rasm yordamchilari ---------- */

export const loadImage = (src) =>
    new Promise((resolve, reject) => {
        const img = new Image()
        img.onload = () => resolve(img)
        img.onerror = reject
        img.src = src
    })

/**
 * Fayl -> kichraytirilgan JPEG data URL (eng katta tomon maxSize).
 * Nega: telefon rasmi 5-10 MB. Kesishdan oldin 2400px ga tushiramiz.
 */
export async function resizeImage(file, maxSize, quality = 0.9) {
    const url = URL.createObjectURL(file)
    try {
        const img = await loadImage(url)
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
        const canvas = document.createElement("canvas")
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height)
        return canvas.toDataURL("image/jpeg", quality)
    } finally {
        URL.revokeObjectURL(url)
    }
}

function rgbToHsl(r, g, b) {
    r /= 255
    g /= 255
    b /= 255
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const l = (max + min) / 2
    let h = 0
    let s = 0
    if (max !== min) {
        const d = max - min
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
        if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
        else if (max === g) h = (b - r) / d + 2
        else h = (r - g) / d + 4
        h *= 60
    }
    // Kulrang rasmda ranglarni "to'qib chiqarmaymiz", rangli rasmda esa biroz yorqinlashtiramiz
    const sat = s < 0.1 ? s * 100 : clamp(s * 125, 35, 90)
    return [Math.round(h), Math.round(sat), Math.round(clamp(l * 100, 40, 60))]
}

/** Rasmni chap / o'rta / o'ng uchdan biriga bo'lib, har birining o'rtacha rangini [h,s,l] qilib qaytaradi */
export async function extractPalette(src) {
    const img = await loadImage(src)
    const W = 24
    const H = 8
    const canvas = document.createElement("canvas")
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext("2d", { willReadFrequently: true })
    ctx.drawImage(img, 0, 0, W, H)
    const { data } = ctx.getImageData(0, 0, W, H)

    return [0, 1, 2].map((band) => {
        let r = 0, g = 0, b = 0, n = 0
        for (let y = 0; y < H; y++) {
            for (let x = Math.floor((W / 3) * band); x < Math.floor((W / 3) * (band + 1)); x++) {
                const i = (y * W + x) * 4
                r += data[i]
                g += data[i + 1]
                b += data[i + 2]
                n++
            }
        }
        return rgbToHsl(r / n, g / n, b / n)
    })
}

const FALLBACK_COLORS = [[268, 75, 48], [228, 78, 56], [330, 80, 56]]

/**
 * Banner ostidagi "yorug'lik": banner rangi pastga oqib tushadi (ambilight / color bleeding).
 * Bu faqat statik gradient: blur yo'q, shuning uchun FPS'ga ta'sir qilmaydi.
 */
export function glowBackground(colors) {
    const [a, b, c] = colors || FALLBACK_COLORS
    const hsl = (x, alpha) => `hsl(${x[0]} ${x[1]}% ${x[2]}% / ${alpha})`
    return [
        `radial-gradient(ellipse 60% 100% at 10% 0%, ${hsl(a, 0.32)}, transparent 72%)`,
        `radial-gradient(ellipse 60% 100% at 50% 0%, ${hsl(b, 0.26)}, transparent 72%)`,
        `radial-gradient(ellipse 60% 100% at 90% 0%, ${hsl(c, 0.32)}, transparent 72%)`,
    ].join(", ")
}

/* ---------- Spotify ---------- */

export function parseSpotifyUrl(input) {
    const m = input.trim().match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|album|track|artist)\/([A-Za-z0-9]{10,})/)
    return m ? { kind: m[1], url: `https://open.spotify.com/${m[1]}/${m[2]}` } : null
}

// oEmbed: kalit va login talab qilmaydi. Brauzer CORS'ga ruxsat bermasa null qaytadi (karta gradient bilan chiqadi).
const metaCache = new Map()
export function getSpotifyMeta(url) {
    if (!metaCache.has(url)) {
        metaCache.set(
            url,
            fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`)
                .then((r) => (r.ok ? r.json() : null))
                .then((j) => (j ? { title: j.title, cover: j.thumbnail_url } : null))
                .catch(() => null)
        )
    }
    return metaCache.get(url)
}

export function useSpotifyMeta(url) {
    const [meta, setMeta] = useState(null)
    useEffect(() => {
        let alive = true
        getSpotifyMeta(url).then((m) => alive && setMeta(m))
        return () => {
            alive = false
        }
    }, [url])
    return meta
}

/* ---------- Hooks ---------- */

// Imzo: [value, setValue, ready]. Keyinroq useProfileDoc (Firebase) bilan almashtirsa bo'ladi.
export function usePersisted(key, makeInitialValue) {
    const [value, setValue] = useState(makeInitialValue)
    const [ready, setReady] = useState(false)

    useEffect(() => {
        try {
            const raw = localStorage.getItem(key)
            if (raw) setValue(JSON.parse(raw))
        } catch { }
        setReady(true)
    }, [key])

    useEffect(() => {
        if (!ready) return
        const t = setTimeout(() => {
            try {
                localStorage.setItem(key, JSON.stringify(value))
            } catch { }
        }, 300)
        return () => clearTimeout(t)
    }, [key, value, ready])

    return [value, setValue, ready]
}
export function normalizeProfileData(data) {
    const initial = makeInitial()

    if (!data || typeof data !== "object") return initial

    return {
        ...initial,
        ...data,

        profile: {
            ...initial.profile,
            ...(data.profile || {}),
        },

        interests: Array.isArray(data.interests)
            ? data.interests.filter(Boolean)
            : initial.interests,

        links: Array.isArray(data.links)
            ? data.links.filter(Boolean)
            : initial.links,

        playlists: Array.isArray(data.playlists)
            ? data.playlists.filter(
                (item) => item && typeof item === "object" && item.kind
            )
            : initial.playlists,

        blocks: Array.isArray(data.blocks)
            ? data.blocks.filter(
                (item) => item && typeof item === "object" && item.type
            )
            : initial.blocks,
    }
}