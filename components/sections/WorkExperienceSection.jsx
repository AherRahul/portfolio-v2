'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { FiMapPin } from 'react-icons/fi'
import { gsap } from '@/lib/gsap'
import { useFitToBox } from '@/lib/useFitToBox'
import { STEPS } from '@/lib/sections'
import { useIsPhone } from '@/lib/useIsPhone'
import profile from '@/data/profile.json'
import content from '@/data/content.json'
import styles from '@/styles/sections/WorkExperienceSection.module.css'

// ── Work Experience ───────────────────────────────────────────
// From 768 px up: a career timeline on the left (newest first) and one
// detail panel on the right for the selected role - summary, every
// contribution in full, stack, dates, time spent and, where there were
// any, the promotions within that company. Below 1024 px the
// timeline turns into a row of tabs above the panel.
// Phones: every role in full, one after another down a timeline. The page
// scrolls natively there, so the section is as tall as it needs to be.

const EXPS = profile.experience
const COPY = content.experience

// ── Dates ─────────────────────────────────────────────────────
// profile.json writes dates as "Nov 2025" and the current role's end as
// "Present". A "month index" (year * 12 + month) makes them subtractable.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function monthIndex(label) {
  const [month, year] = label.split(' ')
  return Number(year) * 12 + MONTHS.indexOf(month)
}

const isCurrent = (exp) => exp.periodEnd === 'Present'

// Months in a role, counting its first and last month (as LinkedIn does)
function monthsInRole(exp, nowMonth) {
  const end = isCurrent(exp) ? nowMonth : monthIndex(exp.periodEnd)
  return end - monthIndex(exp.period) + 1
}

// 14 → "1 yr 2 mos"
function formatMonths(total) {
  const years  = Math.floor(total / 12)
  const months = total % 12
  const parts  = []
  if (years)  parts.push(`${years} yr${years > 1 ? 's' : ''}`)
  if (months) parts.push(`${months} mo${months > 1 ? 's' : ''}`)
  return parts.join(' ')
}

const FIRST_START = Math.min(...EXPS.map((exp) => monthIndex(exp.period)))
// Shown until the page hydrates (see useCurrentMonth)
const YEARS_FALLBACK = profile.stats.find((s) => /year/i.test(s.label))?.value ?? ''

// ── Client-only values ────────────────────────────────────────
// The page is prerendered at build time. The current month is only known
// in the browser, so the static HTML renders without "now", and the browser
// fills it in after hydration (no mismatch between the two). The phone
// layout works the same way (lib/useIsPhone.js).
const noopSubscribe = () => () => {}
function clientMonth() {
  const now = new Date()
  return now.getFullYear() * 12 + now.getMonth()
}

function useCurrentMonth() {
  return useSyncExternalStore(noopSubscribe, clientMonth, () => null)
}

// ── Highlights ────────────────────────────────────────────────
// Hard numbers, "zero ..." outcomes and awards in a contribution get
// emphasis: "90%", "180,000", "zero downtime", "SPOT Award",
// "Team Impact Award (Q2 2020)". The data stays plain text.
// An award is its capitalised words before "Award", so write "a SPOT
// Award", never "The SPOT Award" (a capital "The" would join the name).
// Case-sensitive on purpose: with the i flag, [A-Z] would take the
// lowercase words before an award too.
const HIGHLIGHT = /(\d[\d,.]*\s?%|\d{1,3}(?:,\d{3})+|[Zz]ero [\w-]+(?: [\w-]+)?(?=[.,;]|$)|(?:[A-Z][\w-]* )+Award(?: \(Q\d \d{4}\))?)/g

function withHighlights(text) {
  return text.split(HIGHLIGHT).map((part, i) =>
    i % 2 ? <strong key={i} className={styles.hl}>{part}</strong> : part
  )
}

// ── One role in full ──────────────────────────────────────────
// The inside of a detail panel (desktop) or of a timeline card (phones)
function RoleDetails({ exp, nowMonth }) {
  // A current role's length needs "now" (client only)
  const length = isCurrent(exp) && nowMonth === null
    ? ''
    : formatMonths(monthsInRole(exp, nowMonth))

  return (
    <>
      {/* The start year, drawn large and faint behind the text */}
      <span className={styles.yearMark} aria-hidden>{exp.period.split(' ')[1]}</span>

      <div className={styles.panelGrid}>
        <header className={styles.panelHead}>
          <h3 data-rise style={{ '--i': 0 }} className={styles.company}>{exp.company}</h3>
          <p data-rise style={{ '--i': 1 }} className={styles.role}>{exp.role}</p>
        </header>

        <aside className={styles.facts}>
          <div data-rise style={{ '--i': 1 }} className={styles.when}>
            <span className={styles.range}>
              {exp.period} - {exp.periodEnd}
              {isCurrent(exp) && (
                <span className={styles.now}>
                  <span className={styles.nowDot} aria-hidden />
                  {COPY.currentLabel}
                </span>
              )}
            </span>
            <span className={styles.length}>{length}</span>
          </div>
          <p data-rise style={{ '--i': 2 }} className={styles.where}>
            <FiMapPin aria-hidden />
            <span>{exp.location}</span>
            <span className={styles.dot} aria-hidden>·</span>
            <span>{exp.type}</span>
          </p>
          {/* Promotions within the company, newest first (optional) */}
          {exp.titles?.length > 1 && (
            <div data-rise style={{ '--i': 3 }} className={styles.titles}>
              <h4 className={styles.label}>{COPY.titlesLabel}</h4>
              <ol className={styles.titleList}>
                {exp.titles.map((t) => (
                  <li key={t.role} className={styles.titleItem}>
                    <span className={styles.titleRole}>{t.role}</span>
                    <span className={styles.titlePeriod}>{t.period} - {t.periodEnd}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <div data-rise style={{ '--i': 4 }} className={styles.stack}>
            <h4 className={styles.label}>{COPY.stackLabel}</h4>
            <ul className={styles.chips}>
              {exp.tech.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        </aside>

        <div className={styles.main}>
          <p data-rise style={{ '--i': 2 }} className={styles.lead}>{exp.desc}</p>
          <h4 data-rise style={{ '--i': 3 }} className={styles.label}>{COPY.contributionsLabel}</h4>
          <ul className={styles.points}>
            {exp.bullets.map((b, bi) => (
              <li key={bi} data-rise style={{ '--i': 4 + bi }} className={styles.point}>
                {withHighlights(b)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}

export default function WorkExperienceSection() {
  const sectionRef = useRef(null)
  const headRef    = useRef(null)
  const boxRef     = useRef(null)
  const fitRef     = useRef(null)
  const railRef    = useRef(null)
  const tabRefs    = useRef([])
  const dwellRef   = useRef(0)

  const [active, setActive] = useState(0)
  const nowMonth = useCurrentMonth()
  const isPhone  = useIsPhone()

  // Shrink the whole layout if a short screen cannot hold it (from 768 px
  // up). Phones are skipped by the hook: the section grows there instead.
  useFitToBox(boxRef, fitRef)

  const years = nowMonth === null
    ? YEARS_FALLBACK
    : `${Math.floor((nowMonth - FIRST_START + 1) / 12)}+`

  // ── Choosing a role ───────────────────────────────────────
  function select(i, { focus = false } = {}) {
    clearTimeout(dwellRef.current)
    setActive(i)
    if (focus) tabRefs.current[i]?.focus()
  }

  // Arrow keys move along the timeline (it is a tab list)
  function onTabKeyDown(e, i) {
    const n = EXPS.length
    const target = {
      ArrowDown: i + 1, ArrowRight: i + 1,
      ArrowUp:   i - 1, ArrowLeft:  i - 1,
      Home: 0, End: n - 1,
    }[e.key]
    if (target === undefined) return
    e.preventDefault()
    select((target + n) % n, { focus: true })
  }

  // A mouse resting on a role for a moment opens it; passing over does not
  function onTabPointerEnter(e, i) {
    if (e.pointerType !== 'mouse') return
    clearTimeout(dwellRef.current)
    dwellRef.current = setTimeout(() => setActive(i), 140)
  }

  function onTabPointerLeave() {
    clearTimeout(dwellRef.current)
  }

  useEffect(() => () => clearTimeout(dwellRef.current), [])

  // ── Keep the chosen tab in view (tab row, 768-1023 px) ─────
  // Scrolls the row sideways only: scrollIntoView could also move the page.
  useEffect(() => {
    const rail = railRef.current
    const tab  = tabRefs.current[active]
    if (!rail || !tab || rail.scrollWidth <= rail.clientWidth) return
    const left = tab.offsetLeft - (rail.clientWidth - tab.offsetWidth) / 2
    rail.scrollTo({ left: Math.max(0, left), behavior: 'smooth' })
  }, [active])

  // ── Entrance: plays each time the section comes into view ─
  // Re-run when the layout switches (phone ↔ wider), which swaps the markup.
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const headParts = headRef.current.children
    const stops     = section.querySelectorAll('[data-stop]')
    const panels    = section.querySelectorAll('[data-panels]')
    let timeline = null
    let shown    = false

    function hide() {
      timeline?.kill()
      gsap.set(headParts, { opacity: 0, y: 18 })
      gsap.set(stops,     { opacity: 0, x: -16 })
      if (panels.length) gsap.set(panels, { opacity: 0, y: 26 })
    }

    function show() {
      timeline?.kill()
      timeline = gsap.timeline()
        .to(headParts, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08 }, 0)
        .to(stops,     { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out', stagger: 0.09 }, 0.2)
      if (panels.length) timeline.to(panels, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 0.3)
    }

    // In view: it reaches into the middle band of the screen (30% - 70%),
    // so its top is above 70% and its bottom below 30%. A phone section can
    // be several screens tall. An observer, not a scroll handler: nothing
    // is measured while the page scrolls.
    const observer = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !shown)      { shown = true;  show() }
      else if (!e.isIntersecting && shown) { shown = false; hide() }
    }, { rootMargin: '-30% 0px -30% 0px' })

    hide()
    observer.observe(section)
    return () => {
      observer.disconnect()
      timeline?.kill()
      gsap.set([...headParts, ...stops, ...panels], { clearProps: 'opacity,transform' })
    }
  }, [isPhone])

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      data-step={STEPS.experience}
      aria-labelledby="experience-title"
    >

      {/* Background: two soft glows, nothing behind the text */}
      <div className={styles.glow} aria-hidden />

      <div className={styles.inner}>

        {/* ── Heading row ── */}
        <header ref={headRef} className={styles.head}>
          <div>
            <p className={styles.kicker}>{COPY.kicker}</p>
            <h2 id="experience-title" className={styles.title}>{COPY.title}</h2>
          </div>
          <dl className={styles.stats}>
            <div className={styles.stat}>
              <dt>{COPY.yearsLabel}</dt>
              <dd>{years}</dd>
            </div>
            <div className={styles.stat}>
              <dt>{COPY.companiesLabel}</dt>
              <dd>{EXPS.length}</dd>
            </div>
          </dl>
        </header>

        {/* ── The roles (fitted to this box from 768 px up) ── */}
        <div ref={boxRef} className={styles.body}>
          <div ref={fitRef} className={styles.layout}>

            {isPhone ? (
              // Phones: every role in full, newest first, down one timeline
              <ol className={styles.roles} aria-label={COPY.timelineLabel}>
                {EXPS.map((exp) => (
                  <li key={exp.id} data-stop className={styles.roleItem}>
                    <span
                      className={`${styles.roleNode} ${isCurrent(exp) ? styles.roleNodeNow : ''}`}
                      aria-hidden
                    />
                    <article data-active className={styles.panel}>
                      <RoleDetails exp={exp} nowMonth={nowMonth} />
                    </article>
                  </li>
                ))}
              </ol>
            ) : (
              <>
                {/* Timeline: one tab per role, newest first */}
                <div
                  ref={railRef}
                  role="tablist"
                  aria-label={COPY.timelineLabel}
                  aria-orientation="vertical"
                  className={styles.rail}
                >
                  {EXPS.map((exp, i) => {
                    const on = i === active
                    return (
                      <button
                        key={exp.id}
                        ref={(el) => { tabRefs.current[i] = el }}
                        type="button"
                        role="tab"
                        id={`exp-tab-${exp.id}`}
                        aria-selected={on}
                        aria-controls={`exp-panel-${exp.id}`}
                        tabIndex={on ? 0 : -1}
                        data-stop
                        data-active={on}
                        className={styles.stop}
                        onClick={() => select(i)}
                        onKeyDown={(e) => onTabKeyDown(e, i)}
                        onPointerEnter={(e) => onTabPointerEnter(e, i)}
                        onPointerLeave={onTabPointerLeave}
                      >
                        <span className={styles.node} aria-hidden />
                        <span className={styles.stopTop}>
                          <span className={styles.stopPeriod}>{exp.period} - {exp.periodEnd}</span>
                          {isCurrent(exp) && (
                            <span className={styles.now}>
                              <span className={styles.nowDot} aria-hidden />
                              {COPY.currentLabel}
                            </span>
                          )}
                        </span>
                        {/* Full name in the timeline, short name in the tab row */}
                        <span className={styles.stopCompany}>{exp.company}</span>
                        <span className={styles.stopShort}>{exp.companyShort}</span>
                        <span className={styles.stopRole}>{exp.role}</span>
                      </button>
                    )
                  })}
                </div>

                {/* Detail panels: all stacked in one grid cell, so the box is
                    as tall as the longest role and nothing jumps on switching */}
                <div data-panels className={styles.panels}>
                  {EXPS.map((exp, i) => {
                    const on = i === active
                    return (
                      <article
                        key={exp.id}
                        id={`exp-panel-${exp.id}`}
                        role="tabpanel"
                        aria-labelledby={`exp-tab-${exp.id}`}
                        tabIndex={on ? 0 : -1}
                        inert={!on}
                        data-active={on}
                        className={styles.panel}
                      >
                        <RoleDetails exp={exp} nowMonth={nowMonth} />
                      </article>
                    )
                  })}
                </div>
              </>
            )}

          </div>
        </div>

      </div>
    </section>
  )
}
