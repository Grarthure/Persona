// HomePage.jsx: bo'limlarni yig'adi va umumiy "picks" holatini ushlab turadi.
// picks: foydalanuvchi kartalarda ♥ bosib tanlaganlari. Friends bo'limi shundan foydalanadi.
"use client"

import { useCallback, useState } from "react"
import { MotionConfig } from "motion/react"
import { FRIENDS, HERO, ROUTES } from "./home-data"
import { Express, Faq, FinalCta, Friends, Hero, InterestCards } from "./home-sections"
import { HomeKeyframes } from "./home-ui"

/**
 * isSignedIn: o'zingizning auth holatingizdan bering (masalan onAuthStateChanged).
 * true bo'lsa asosiy tugma "Open your profile" bo'ladi.
 */
export default function HomePage({ isSignedIn = false }) {
  const [picks, setPicks] = useState(FRIENDS.defaultPicks)

  const togglePick = useCallback(
    (label) => setPicks((cur) => (cur.includes(label) ? cur.filter((l) => l !== label) : [...cur, label])),
    []
  )
  const clearPicks = useCallback(() => setPicks([]), [])

  const cta = isSignedIn
    ? { label: "Open your profile", href: ROUTES.profile }
    : { label: HERO.cta, href: ROUTES.signup }

  return (
    // reducedMotion="user": tizimda "harakatni kamaytirish" yoqilgan bo'lsa, transform animatsiyalar o'chadi
    <MotionConfig reducedMotion="user">
      <HomeKeyframes />
      <div className="bg-background text-foreground">
        <Hero cta={cta} />
        <InterestCards picks={picks} onToggle={togglePick} />
        <Express />
        <Friends picks={picks} onToggle={togglePick} onClear={clearPicks} cta={cta} />
        <Faq />
        <FinalCta cta={cta} />
      </div>
    </MotionConfig>
  )
}
