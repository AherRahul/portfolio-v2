import profile from '@/data/profile.json'

// ── Home page section steps ───────────────────────────────────
// The home page scrolls one "step" (one screen height) at a time, driven by
// goTo() in app/page.js. The projects section takes one step per project, so
// every step after it shifts when a project is added or removed. That is why
// the steps are computed here, once, instead of being typed into components.
//
//   0 intro video · 1 hero · 2 about · 3 .. 2+N projects (one per project)
//   3+N work experience · 4+N publications · 5+N interstitial · 6+N footer

const PROJECT_COUNT = profile.projects.length

export const STEPS = {
  intro:        0,
  hero:         1,
  about:        2,
  projects:     3,
  experience:   3 + PROJECT_COUNT,
  publications: 4 + PROJECT_COUNT,
  interstitial: 5 + PROJECT_COUNT,
  footer:       6 + PROJECT_COUNT,
}

// Number of steps (the footer is the last one)
export const TOTAL_STEPS = STEPS.footer + 1

// ── Jump to a step from anywhere ──────────────────────────────
// Navbar links and CTA buttons call this instead of animating the scroller
// themselves. app/page.js listens and runs the jump through its own goTo(),
// so only one scroll animation ever runs and the wheel lock covers it.
export const SECTION_GOTO_EVENT = 'section-goto'

export function goToSection(step) {
  window.dispatchEvent(new CustomEvent(SECTION_GOTO_EVENT, { detail: { step } }))
}
