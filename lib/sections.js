// ── Home page section steps ───────────────────────────────────
// The home page scrolls one "step" (one screen height) at a time, driven by
// goTo() in app/page.js. The steps live here, once, instead of being typed
// into components.
//
//   0 intro video · 1 hero · 2 AlgoInsight · 3 projects · 4 work experience
//   5 publications · 6 interstitial · 7 footer

export const STEPS = {
  intro:        0,
  hero:         1,
  about:        2,
  projects:     3,
  experience:   4,
  publications: 5,
  interstitial: 6,
  footer:       7,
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

// ── Phones: sections are as tall as their content ─────────────
// From 768 px up every section is exactly one screen, so step N starts at
// N screens. Phones (below 768 px) scroll natively and each section grows to
// fit its content, so a step's position has to be read from the page. Each
// section's root carries data-step={STEPS.x} for that.
export const PHONE_QUERY = '(max-width: 767px)'

export function isPhoneLayout() {
  return window.matchMedia(PHONE_QUERY).matches
}

// The marked sections, in page order, with their tops in scroller coordinates.
// A top is the height of everything in the flow above the section, not its
// getBoundingClientRect(): a sticky section reports where it is stuck.
function flowTop(el, scroller) {
  let top = 0
  for (let node = el; node && node !== scroller; node = node.parentElement) {
    for (let sib = node.previousElementSibling; sib; sib = sib.previousElementSibling) {
      const { position } = getComputedStyle(sib)
      if (position !== 'fixed' && position !== 'absolute') top += sib.offsetHeight
    }
  }
  return top
}

// Scroll handlers ask for these on every frame, so they are measured once
// and kept until a section changes height (a ResizeObserver watches them).
// The marked sections are all the scroller's sections, so their heights are
// everything flowTop adds up.
let cached = null   // { scroller, sections, observer }

function markedSections(scroller) {
  if (cached?.scroller === scroller) return cached.sections

  cached?.observer.disconnect()
  const els      = [...scroller.querySelectorAll('[data-step]')]
  const sections = els.map((el) => ({
    step: Number(el.dataset.step),
    top:  flowTop(el, scroller),
  }))
  const heights  = els.map((el) => el.offsetHeight)

  // The first report only repeats the sizes just measured, so compare
  // heights rather than dropping the cache on any report
  const observer = new ResizeObserver(() => {
    if (els.every((el, i) => el.isConnected && el.offsetHeight === heights[i])) return
    observer.disconnect()
    if (cached?.observer === observer) cached = null
  })
  els.forEach((el) => observer.observe(el))

  cached = { scroller, sections, observer }
  return sections
}

// Where a step starts, as a scrollTop of the scroller (<main>).
// A step with no marker of its own (interstitial, footer) is that many
// screens into the marked section before it: the publications wrapper
// scrolls publications → interstitial → footer one screen at a time.
export function stepTop(step, scroller) {
  const vh = window.innerHeight
  if (!isPhoneLayout()) return step * vh
  const before = markedSections(scroller).filter((s) => s.step <= step).pop()
  if (!before) return step * vh
  return Math.round(before.top + (step - before.step) * vh)
}

// The step currently at the top of the screen
export function currentStep(scroller) {
  const vh = window.innerHeight
  if (!isPhoneLayout()) return Math.round(scroller.scrollTop / vh)
  // A third of a screen in, so a section counts once it fills the view
  const line     = scroller.scrollTop + vh / 3
  const sections = markedSections(scroller)
  const at       = sections.findLastIndex((s) => s.top <= line)
  if (at < 0) return 0
  // Unmarked steps (interstitial, footer) are a screen each into the section;
  // a tall section never counts past the next marked one
  const { step, top } = sections[at]
  const last = at + 1 < sections.length ? sections[at + 1].step - 1 : TOTAL_STEPS - 1
  return Math.min(last, step + Math.max(0, Math.floor((line - top) / vh)))
}

// ── Can a section be seen? ────────────────────────────────────
// For loops that should only run while their section is on screen (WebGL
// scenes, CSS animations). From 768 px up the sections are sticky and stack,
// so a section stays on screen underneath the next one after it has been
// covered: an IntersectionObserver would still call it visible. Visibility
// is worked out from the scroll position instead. A section is visible from
// when it starts rising in (a screen before its step) until the section
// that covers it arrives (coverStep; null for the last one). On phones the
// same numbers mean "until it has scrolled away".
// onChange(visible) runs at once and again whenever the answer changes.
// Returns a function that stops watching.
export function watchSection(step, coverStep, onChange) {
  const scroller = document.querySelector('main')
  if (!scroller) { onChange(true); return () => {} }

  let visible = null
  let frame   = 0
  function update() {
    frame = 0
    const y    = scroller.scrollTop
    const from = stepTop(step, scroller) - window.innerHeight
    const to   = coverStep == null ? Infinity : stepTop(coverStep, scroller)
    const now  = y > from && y < to
    if (now !== visible) { visible = now; onChange(now) }
  }
  // At most once a frame, however many scroll events arrive
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update)
  }

  update()
  scroller.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  return () => {
    cancelAnimationFrame(frame)
    scroller.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
  }
}
