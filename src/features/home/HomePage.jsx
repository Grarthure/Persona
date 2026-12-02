"use client"

import { useCallback, useState } from "react"
import { MotionConfig } from "motion/react"
import { FRIENDS, HERO, ROUTES } from "./home-data"
import {
  Express,
  Faq,
  FinalCta,
  Friends,
  Hero,
  InterestCards,
} from "./home-sections"
import { HomeKeyframes } from "./home-ui"

// Collects page sections and manages selected interests.
// `picks` contains the interests selected by clicking the heart button.

export default function HomePage({ isSignedIn = false }) {
  const [picks, setPicks] = useState(FRIENDS.defaultPicks)

  const togglePick = useCallback(
    (label) =>
      setPicks((cur) =>
        cur.includes(label)
          ? cur.filter((l) => l !== label)
          : [...cur, label]
      ),
    []
  )

  const clearPicks = useCallback(() => setPicks([]), [])

  const cta = isSignedIn
    ? { label: "Open your profile", href: ROUTES.profile }
    : { label: HERO.cta, href: ROUTES.signup }

  return (
    <MotionConfig reducedMotion="user">
      <HomeKeyframes />

      <div className="bg-background text-foreground">
        <Hero cta={cta} />
        <InterestCards picks={picks} onToggle={togglePick} />
        <Express />
        <Friends
          picks={picks}
          onToggle={togglePick}
          onClear={clearPicks}
          cta={cta}
        />
        <Faq />
        <FinalCta cta={cta} />
      </div>
    </MotionConfig>
  )
}