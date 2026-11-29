// home-data.js: Home page'dagi BARCHA matn va ma'lumotlar shu yerda.
import {
  BookOpen, Brush, Clapperboard, Cpu, Flame, Gamepad2, Lightbulb, MapPin, Music, Puzzle, Smile, Swords, Target, Trophy, Zap,
} from "lucide-react"

// Loyihangizdagi haqiqiy yo'llarga moslang
export const ROUTES = {
  signup: "/signup",
  login: "/login",
  profile: "/profile",
}

/*
 * RASMLAR:
 * Har item'da `cover` bor, rasm avtomatik topiladi (home-lib.js ichida):
 *   movie   -> iTunes poster          album   -> iTunes albom muqovasi
 *   anime   -> Jikan (MyAnimeList)    steam   -> Steam o'yin muqovasi (q = appid)
 *   keyword -> mavzuga mos foto (hobby / lifestyle)
 * O'zingizning rasmingiz uchun item'ga `image` qo'shing, u hammadan ustun turadi:
 *   image: "https://.../interstellar.jpg"   yoki   image: "/images/interstellar.jpg"  (public/ ichida)
 * Rasm topilmasa karta gradient + sarlavha bilan chiroyli turadi.
 */



export const INTEREST_COVERS = {
  // HOBBIES
  drawing: "/interests/hobby/drawing.webp",
  gaming: "/interests/hobby/gaming.webp",
  hiking: "/interests/hobby/hiking.webp",
  mangareading: "/interests/hobby/mangareading.webp",
  music: "/interests/hobby/music.webp",

  // TASTE — ANIME & MANGA
  aot: "/interests/taste/aot.webp",
  bleach: "/interests/taste/bleach.webp",
  jjk: "/interests/taste/jjk.webp",
  deathnote: "/interests/taste/deathnote.webp",
  steinsgate: "/interests/taste/steinsgate.webp",

  // TASTE — MOVIES
  inception: "/interests/taste/inception.webp",
  interstellar: "/interests/taste/interstellar.webp",
  parasite: "/interests/taste/parasite.webp",
  breakingbad: "/interests/taste/breakingbad.webp",
  whiplash: "/interests/taste/whiplash.webp",

  // TASTE — GAMING
  csgo2: "/interests/taste/csgo2.webp",
  eldenring: "/interests/taste/eldenring.webp",
  hollowknight: "/interests/taste/hollowknight.webp",
  minecraft: "/interests/taste/minecraft.webp",
  persona: "/interests/taste/persona.webp",

  // TASTE — MUSIC
  xxxtentacion: "/interests/taste/xxxtentacion.webp",
  michael: "/interests/taste/mj.webp",
  theweeknd: "/interests/taste/theweeknd.webp",
  twentyonepilots: "/interests/taste/twentyonepilots.webp",
  gorillaz: "/interests/taste/gorillazz.webp",
}


/* ---------- 1. Hero ---------- */
export const HERO = {
  question: "What are you passionate about?",
  highlight: "passionate", // gradient bilan ajratiladigan so'z
  lead: "Want to find friends who share your interests?",
  text: "Create your Persona and let people discover what makes you, you.",
  cta: "Create your Persona",
  secondary: "Browse interests",
}

// Hero'dagi aylanib turuvchi namunaviy profillar (to'qima). colors: [[h,s,l] x3]
export const HERO_PERSONAS = [
  {
    id: "luna",
    name: "Luna Park",
    username: "lunapark",
    bio: "Night walks, lo-fi and way too many sketchbooks.",
    tags: ["Drawing", "Frieren", "Night drives", "Joji"],
    playlist: "Late Night Lo-fi",
    inCommon: 12,
    colors: [[262, 78, 52], [228, 80, 58], [318, 76, 56]],
  },
  {
    id: "kai",
    name: "Kai Mori",
    username: "kaimori",
    bio: "Rewatching Interstellar and climbing things on weekends.",
    tags: ["Interstellar", "The Weeknd", "Hiking", "Elden Ring"],
    playlist: "Neon Drive",
    inCommon: 9,
    colors: [[188, 80, 46], [222, 82, 56], [276, 76, 54]],
  },
  {
    id: "sora",
    name: "Sora Hale",
    username: "sorahale",
    bio: "Film photography, Bleach reruns and slow mornings.",
    tags: ["Photography", "Bleach", "Frank Ocean", "Camping"],
    playlist: "Sunday Standards",
    inCommon: 7,
    colors: [[28, 86, 54], [348, 80, 56], [300, 60, 50]],
  },
]

/* ---------- 2. Interest cards ---------- */
// Har karta: savol + ichida aylanuvchi rasmli slayd. label = tanlov kaliti (barcha item'lar bo'yicha noyob).

export const INTEREST_CARDS = [
  {
    id: "movies",
    label: "Movies & Cinema",
    question: "What movies do you love the most?",
    text: "What makes them special to you?",
    items: [
      {
        label: "Interstellar",
        title: "Interstellar",
        meta: "Christopher Nolan · 2014",
        text: "A father crosses the stars to get home. Time becomes the price.",
        image: INTEREST_COVERS.interstellar,
        from: "hsl(222 70% 14%)",
        to: "hsl(205 85% 45%)",
      },
      {
        label: "Inception",
        title: "Inception",
        meta: "Christopher Nolan · 2010",
        text: "A heist inside a dream, where a spinning top decides what is real.",
        image: INTEREST_COVERS.inception,
        from: "hsl(210 25% 14%)",
        to: "hsl(32 60% 48%)",
      },
      {
        label: "Whiplash",
        title: "Whiplash",
        meta: "Damien Chazelle · 2014",
        text: "One drummer, one relentless teacher and the price of greatness.",
        image: INTEREST_COVERS.whiplash,
        from: "hsl(12 70% 16%)",
        to: "hsl(38 90% 52%)",
      },
      {
        label: "Parasite",
        title: "Parasite",
        meta: "Bong Joon-ho · 2019",
        text: "Two families, one house and a staircase that says it all.",
        image: INTEREST_COVERS.parasite,
        from: "hsl(150 35% 12%)",
        to: "hsl(95 40% 42%)",
      },
      {
        label: "Breaking Bad",
        title: "Breaking Bad",
        meta: "Vince Gilligan · 2008",
        text: "A chemistry teacher enters the drug trade, transforming his life one decision at a time.",
        image: INTEREST_COVERS.breakingbad,
        from: "hsl(345 55% 28%)",
        to: "hsl(195 65% 48%)",
      },
    ],
  },

  {
    id: "music",
    label: "Music Taste",
    question: "Are you into indie music?",
    text: "Do you think your music taste is unique?",
    items: [
      {
        label: "The Weeknd",
        title: "The Weeknd",
        meta: "R&B · Synth-pop",
        text: "Neon nights and a voice made for 3 a.m. Start with Blinding Lights.",
        image: INTEREST_COVERS.theweeknd,
        from: "hsl(350 75% 40%)",
        to: "hsl(20 85% 55%)",
      },
      {
        label: "Twenty One Pilots",
        title: "Twenty One Pilots",
        meta: "Alternative · Duo",
        text: "Piano, drums and honest lyrics about overthinking. Try Stressed Out.",
        image: INTEREST_COVERS.twentyonepilots,
        from: "hsl(0 70% 35%)",
        to: "hsl(30 20% 15%)",
      },
      {
        label: "XXXTENTACION",
        title: "XXXTENTACION",
        meta: "Hip-hop · Emo",
        text: "Raw, restless and unfiltered. Try Moonlight.",
        image: INTEREST_COVERS.xxxtentacion,
        from: "hsl(0 0% 12%)",
        to: "hsl(280 50% 40%)",
      },
      {
        label: "Michael Jackson",
        title: "Michael Jackson",
        meta: "Pop · King of Pop",
        text: "Timeless melodies, iconic performances and a sound that changed pop music.",
        image: INTEREST_COVERS.michael,
        from: "hsl(215 60% 30%)",
        to: "hsl(190 70% 50%)",
      },
      {
        label: "Gorillaz",
        title: "Gorillaz",
        meta: "Alternative · Virtual Band",
        text: "A virtual band blending alternative, electronic and hip-hop into something unique.",
        image: INTEREST_COVERS.gorillaz,
        from: "hsl(30 80% 45%)",
        to: "hsl(330 60% 45%)",
      },
    ],
  },

  {
    id: "games",
    label: "Gaming",
    question: "What games do you enjoy most?",
    text: "Would you like to find someone to play with?",
    items: [
      {
        label: "Elden Ring",
        title: "Elden Ring",
        meta: "FromSoftware · 2022",
        text: "A broken world, a hard road and a map that keeps surprising you.",
        image: INTEREST_COVERS.eldenring,
        from: "hsl(40 60% 20%)",
        to: "hsl(45 90% 55%)",
      },
      {
        label: "Persona 3",
        title: "Persona 3",
        meta: "ATLUS · 2006",
        text: "A group of students confronts the mysteries of the Dark Hour and the meaning of life.",
        image: INTEREST_COVERS.persona,
        from: "hsl(220 65% 30%)",
        to: "hsl(195 80% 55%)",
      },
      {
        label: "Minecraft",
        title: "Minecraft",
        meta: "Mojang · 2011",
        text: "A blank world and nothing but your own imagination.",
        image: INTEREST_COVERS.minecraft,
        from: "hsl(120 40% 22%)",
        to: "hsl(95 55% 45%)",
      },
      {
        label: "Hollow Knight",
        title: "Hollow Knight",
        meta: "Team Cherry · 2017",
        text: "A silent knight, a fallen kingdom and beautiful sadness.",
        image: INTEREST_COVERS.hollowknight,
        from: "hsl(230 40% 14%)",
        to: "hsl(215 50% 45%)",
      },
      {
        label: "Counter-Strike 2",
        title: "Counter-Strike 2",
        meta: "Valve · 2023",
        text: "Tactical rounds where one good call changes everything.",
        image: INTEREST_COVERS.csgo2,
        from: "hsl(30 30% 18%)",
        to: "hsl(38 70% 50%)",
      },
    ],
  },

  {
    id: "anime",
    label: "Anime & Manga",
    question: "Which anime changed your perspective?",
    text: "Which characters do you relate to?",
    items: [
      {
        label: "Attack on Titan",
        title: "Attack on Titan",
        meta: "Hajime Isayama · 2013",
        text: "Walls, titans and a hard question about freedom.",
        image: INTEREST_COVERS.aot,
        from: "hsl(30 25% 16%)",
        to: "hsl(15 55% 45%)",
      },
      {
        label: "Bleach",
        title: "Bleach",
        meta: "Tite Kubo · 2004",
        text: "A teenager with a sword and a duty to guide lost souls.",
        image: INTEREST_COVERS.bleach,
        from: "hsl(25 90% 30%)",
        to: "hsl(45 95% 55%)",
      },
      {
        label: "Death Note",
        title: "Death Note",
        meta: "Tsugumi Ohba · 2006",
        text: "A notebook, a moral line and a battle of minds.",
        image: INTEREST_COVERS.deathnote,
        from: "hsl(0 0% 10%)",
        to: "hsl(0 70% 38%)",
      },
      {
        label: "Steins;Gate",
        title: "Steins;Gate",
        meta: "White Fox · 2011",
        text: "A self-proclaimed mad scientist discovers that changing the past comes at a terrible cost.",
        image: INTEREST_COVERS.steinsgate,
        from: "hsl(155 45% 20%)",
        to: "hsl(190 65% 48%)",
      },
      {
        label: "Jujutsu Kaisen",
        title: "Jujutsu Kaisen",
        meta: "MAPPA · 2020",
        text: "A teenager enters the world of curses, where every battle comes at a price.",
        image: INTEREST_COVERS.jjk,
        from: "hsl(260 50% 20%)",
        to: "hsl(290 65% 50%)",
      },
    ],
  },

  {
    id: "hobbies",
    label: "Hobbies & Creativity",
    question: "What do you love doing when nobody expects anything from you?",
    text: "",
    items: [
      {
        label: "Hiking",
        title: "Hiking",
        meta: "Outdoors",
        text: "Long trails, slow thoughts and a view that makes the climb worth it.",
        image: INTEREST_COVERS.hiking,
        from: "hsl(160 50% 22%)",
        to: "hsl(140 55% 50%)",
      },
      {
        label: "Drawing",
        title: "Drawing",
        meta: "Art",
        text: "Pencil, paper and an hour that quietly disappears.",
        image: INTEREST_COVERS.drawing,
        from: "hsl(28 70% 30%)",
        to: "hsl(48 85% 60%)",
      },
      {
        label: "Gaming",
        title: "Gaming",
        meta: "Interactive",
        text: "Exploring worlds, mastering mechanics and chasing the next challenge.",
        image: INTEREST_COVERS.gaming,
        from: "hsl(220 55% 22%)",
        to: "hsl(260 65% 55%)",
      },
      {
        label: "Manga Reading",
        title: "Manga Reading",
        meta: "Reading",
        text: "Getting lost in illustrated stories, one chapter at a time.",
        image: INTEREST_COVERS.mangareading,
        from: "hsl(270 40% 20%)",
        to: "hsl(320 55% 50%)",
      },
      {
        label: "Music",
        title: "Music",
        meta: "Art",
        text: "Finding a sound for every mood and a feeling for every melody.",
        image: INTEREST_COVERS.music,
        from: "hsl(190 45% 20%)",
        to: "hsl(210 70% 52%)",
      },
    
    ],
  },
]


/* ---------- 3. What people can express ---------- */
export const EXPRESS = {
  title: "Not just music and movies.",
  text: "Whatever you care about has a place on your profile.",
  hint: "Tap any to see how it looks.",
  items: [
    { label: "Interests & Passions", icon: Flame, example: "Obsessed with deep-sea documentaries." },
    { label: "Hobbies & Activities", icon: Puzzle, example: "Sketching at the park every Sunday." },
    { label: "Music Taste", icon: Music, example: "Late-night R&B, mostly The Weeknd." },
    { label: "Movies & TV Shows", icon: Clapperboard, example: "Rewatching Interstellar once a year." },
    { label: "Anime & Manga", icon: Swords, example: "Bleach rewatch, third time and counting." },
    { label: "Books & Literature", icon: BookOpen, example: "Rereading Dune in the rain." },
    { label: "Games", icon: Gamepad2, example: "Hollow Knight, 100% completion." },
    { label: "Sports", icon: Trophy, example: "Pickup football every weekend." },
    { label: "Art & Creativity", icon: Brush, example: "Digital portraits in a limited palette." },
    { label: "Personality", icon: Smile, example: "Introvert with a very loud playlist." },
    { label: "Skills & Talents", icon: Zap, example: "Solves a Rubik's cube in under a minute." },
    { label: "Thoughts & Worldview", icon: Lightbulb, example: "Small habits beat big plans." },
    { label: "Dreams & Goals", icon: Target, example: "See the northern lights once." },
    { label: "Favorite Places", icon: MapPin, example: "The corner café by the river." },
    { label: "Technology & Gadgets", icon: Cpu, example: "Mechanical keyboards and far too many cables." },
  ],
}

/* ---------- 4. Friends with shared interests ---------- */
export const FRIENDS = {
  title: "Find people who get your interests.",
  text: "Meet people who love the same music, obsess over the same movies, play the same games, or share your hobbies.",
  cta: "Find Your People",
  hint: "Tap the heart on any card above to add it here.",
  empty: "Tap the heart on a few cards above to see who shares them.",
  defaultPicks: ["Interstellar", "The Weeknd", "Attack on Titan"],
  // To'qima namunaviy odamlar (marquee'da aylanadi). picks = INTEREST_CARDS ichidagi label'lar. hue = avatar rangi.
  people: [
    { name: "Maya", handle: "maya.frames", hue: 330, picks: ["Interstellar", "Whiplash", "The Weeknd", "Frank Ocean", "Photography", "Hiking"] },
    { name: "Jasur", handle: "jasur.gg", hue: 200, picks: ["Elden Ring", "Valorant", "Death Note", "Attack on Titan", "Bleach", "Road trips"] },
    { name: "Sofia", handle: "sofia.draws", hue: 280, picks: ["Parasite", "Spirited Away", "Frieren", "Drawing", "Joji", "Camping"] },
    { name: "Aiden", handle: "aiden.nights", hue: 250, picks: ["Interstellar", "Inception", "XXXTENTACION", "Code Geass", "Night drives", "Stargazing"] },
    { name: "Lina", handle: "lina.writes", hue: 20, picks: ["Writing", "Frank Ocean", "Spirited Away", "Travel", "Guitar", "Joji"] },
    { name: "Omar", handle: "omar.plays", hue: 150, picks: ["Counter-Strike 2", "Minecraft", "Twenty One Pilots", "Bleach", "Valorant", "Road trips"] },
    { name: "Nika", handle: "nika.trails", hue: 170, picks: ["Hiking", "Camping", "Photography", "Stargazing", "Interstellar", "The Weeknd"] },
    { name: "Daniel", handle: "dan.rewinds", hue: 10, picks: ["Inception", "Whiplash", "Hollow Knight", "Guitar", "Twenty One Pilots", "Night drives"] },
    { name: "Zarina", handle: "zarina.ink", hue: 300, picks: ["Drawing", "Attack on Titan", "Frieren", "Travel", "Parasite", "Joji"] },
    { name: "Leo", handle: "leo.loops", hue: 45, picks: ["Elden Ring", "Hollow Knight", "XXXTENTACION", "Death Note", "Minecraft", "Writing"] },
  ],
}

/* ---------- FAQ (o'zgartirilmagan) ---------- */
export const FAQS = [
  { q: "What is Persona?", a: "Persona is a profile that shows who you are through your taste: interests, blocks, playlists and traits, all on one shareable page." },
  { q: "What can I put on my profile?", a: "A banner, an avatar, a bio, links, interests, up to three Spotify playlists and blocks (quotes, traits, favorites and links)." },
  { q: "How does resonance work?", a: "Resonance compares what you and another person have in common, such as interests and traits, and turns the overlap into a percentage. Try the live demo above." },
  { q: "Can I control what others see?", a: "Yes. Your profile has privacy settings, so you decide what is public and what stays hidden, like your email." },
  { q: "Can I change my banner and avatar later?", a: "Anytime. Upload a new image, drag it into position and zoom. The glow under your banner updates to match its colors." },
]

/* ---------- 5. Final CTA ---------- */
export const FINAL = {
  title: "Your interests are a good place to start.",
  text: "Create your Persona. Discover people with something in common.",
  cta: "Create Your Persona",
}
