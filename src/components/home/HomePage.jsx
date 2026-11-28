// HomePage.jsx: bo'limlarni tartib bilan yig'adi. Mantiq va matn boshqa fayllarda.
import { ROUTES } from "./home-data"
import { BlocksShowcase, Faq, Features, FinalCta, Hero, HowItWorks, ResonanceDemo, Stats } from "./home-sections"

/**
 * isSignedIn: o'zingizning auth holatingizdan bering (masalan onAuthStateChanged).
 * true bo'lsa asosiy tugma "Open your profile" bo'ladi.
 */
export default function HomePage({ isSignedIn = false }) {
  const cta = isSignedIn
    ? { label: "Open your profile", href: ROUTES.profile }
    : { label: "Create your Persona", href: ROUTES.signup }

  return (
    <div className="bg-background text-foreground">
      <Hero cta={cta} />
      <Stats />
      <Features />
      <HowItWorks />
      <ResonanceDemo />
      <BlocksShowcase />
      <Faq />
      <FinalCta cta={cta} />
    </div>
  )
}
