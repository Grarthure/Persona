
// home-data.js: Home page'dagi BARCHA matn va ma'lumotlar shu yerda.
// Matnni o'zgartirish uchun komponentlarga tegmaysiz.
import { Layers, Heart, Trophy, Users, Music, Palette, UserPlus, Share2 } from "lucide-react"

// Loyihangizdagi haqiqiy yo'llarga moslang
export const ROUTES = {
  signup: "/signup",
  login: "/login",
  profile: "/profile",
}

/* ---------- Hero: aylanib turuvchi namunaviy profillar (to'qima personajlar) ---------- */
// colors: banner rangi [[h,s,l] x3]. Fon yorug'ligi va banner gradienti shundan hosil bo'ladi.
export const HERO_PERSONAS = [
  {
    id: "luna",
    name: "Luna Park",
    username: "lunapark",
    bio: "Night walks, lo-fi and way too many anime watchlists.",
    tags: ["Lo-fi", "Slice of life", "Night walks", "Coffee"],
    playlist: "Late Night Lo-fi",
    resonance: 94,
    colors: [[262, 78, 52], [228, 80, 58], [318, 76, 56]],
  },
  {
    id: "kai",
    name: "Kai Mori",
    username: "kaimori",
    bio: "Cyberpunk worlds, indie games and synth on repeat.",
    tags: ["Cyberpunk", "Indie games", "Synthwave", "Sci-fi"],
    playlist: "Neon Drive",
    resonance: 88,
    colors: [[188, 80, 46], [222, 82, 56], [276, 76, 54]],
  },
  {
    id: "sora",
    name: "Sora Hale",
    username: "sorahale",
    bio: "Film photography, jazz records and slow mornings.",
    tags: ["Jazz", "Photography", "Minimalism", "Vinyl"],
    playlist: "Sunday Standards",
    resonance: 81,
    colors: [[28, 86, 54], [348, 80, 56], [300, 60, 50]],
  },
]

/* ---------- Mahsulot faktlari (soxta foydalanuvchi soni emas) ---------- */
export const STATS = [
  { value: 5, label: "Taste categories" },
  { value: 4, label: "Block types" },
  { value: 3, label: "Pinned playlists" },
  { value: 1, label: "Link to share it all" },
]

export const FEATURES = [
  { icon: Layers, title: "Profile blocks", text: "Quotes, traits, favorites and links. Build a profile that reads like you, one block at a time." },
  { icon: Heart, title: "Interests & taste", text: "Tag what you love, from lo-fi to cyberpunk, and let your taste shape your page." },
  { icon: Trophy, title: "Quizzes", text: "Take short quizzes to uncover your traits and watch your profile evolve." },
  { icon: Users, title: "Resonance matches", text: "See how closely your taste lines up with other people, as a clear percentage." },
  { icon: Music, title: "Spotify playlists", text: "Pin up to three playlists so people can hear who you are before they say hello." },
  { icon: Palette, title: "Banner & avatar editor", text: "Drag and zoom to frame your images. Your profile picks up the banner's colors automatically." },
]

export const STEPS = [
  { icon: UserPlus, title: "Create your Persona", text: "Sign up with your email and pick a nickname." },
  { icon: Palette, title: "Make it yours", text: "Add a banner, a bio, blocks, interests and playlists." },
  { icon: Trophy, title: "Find your resonance", text: "Take quizzes and see who shares your taste." },
  { icon: Share2, title: "Share one link", text: "Send your profile anywhere. It says the rest." },
]

/* ---------- Resonance demo ---------- */
export const INTEREST_POOL = [
  "Lo-fi", "Cyberpunk", "Slice of life", "Indie games", "Night walks", "Sci-fi", "Jazz", "Photography",
  "Minimalism", "Coffee", "Synthwave", "Anime", "Horror films", "Poetry", "Hiking", "Vinyl",
]

export const DEMO_DEFAULT = ["Lo-fi", "Sci-fi", "Coffee"]

export const DEMO_PEOPLE = [
  { name: "Luna Park", tags: ["Lo-fi", "Slice of life", "Night walks", "Coffee", "Anime", "Poetry"] },
  { name: "Kai Mori", tags: ["Cyberpunk", "Indie games", "Synthwave", "Sci-fi", "Anime", "Night walks"] },
  { name: "Sora Hale", tags: ["Jazz", "Photography", "Minimalism", "Vinyl", "Coffee", "Hiking"] },
  { name: "Ren Ito", tags: ["Horror films", "Indie games", "Sci-fi", "Synthwave", "Poetry", "Lo-fi"] },
]

/* ---------- Blocks showcase ---------- */
export const BLOCK_SAMPLES = [
  { type: "Quote", text: "\u201CStill waters run deep.\u201D" },
  { type: "Trait", text: "Night owl with an early coffee habit." },
  { type: "Favorite", text: "Studio Ghibli marathons on rainy days." },
  { type: "Link", text: "My latest project is live.", url: "example.com" },
]

export const FAQS = [
  { q: "What is Persona?", a: "Persona is a profile that shows who you are through your taste: interests, blocks, playlists and traits, all on one shareable page." },
  { q: "What can I put on my profile?", a: "A banner, an avatar, a bio, links, interests, up to three Spotify playlists and blocks (quotes, traits, favorites and links)." },
  { q: "How does resonance work?", a: "Resonance compares what you and another person have in common, such as interests and traits, and turns the overlap into a percentage. Try the live demo above." },
  { q: "Can I control what others see?", a: "Yes. Your profile has privacy settings, so you decide what is public and what stays hidden, like your email." },
  { q: "Can I change my banner and avatar later?", a: "Anytime. Upload a new image, drag it into position and zoom. The glow under your banner updates to match its colors." },
]
