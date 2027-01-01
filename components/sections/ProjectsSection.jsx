'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { FiArrowUpRight, FiArrowLeft, FiArrowRight } from 'react-icons/fi'
import { gsap } from '@/lib/gsap'
import ProjectCover from '@/components/ui/ProjectCover'
import { hasOwnPage } from '@/lib/projects'
import { STEPS, watchSection } from '@/lib/sections'

import profile from '@/data/profile.json'
import content from '@/data/content.json'
import styles from '@/styles/sections/ProjectsSection.module.css'

// ── Home: Projects ────────────────────────────────────────────
// One screen. Every project as a card in a 3 x 2 grid (one column of
// compact rows on phones). A card opens the project: its own page for the
// creative pieces, its write-up on /projects for the AI products.
//
// Effects:
//   entrance  the title rises word by word, the cards wipe in one after
//             another while each picture settles from a zoom, then the
//             drawn covers start their loops (ProjectCover "play")
//   pointer   cards tilt toward the mouse, a spotlight and a lit border
//             follow it, the picture drifts against the tilt; the
//             "View all projects" button leans toward the mouse
//   phone     the grid becomes a deck: one large card at a time, the next
//             one peeking at the edge. Swipe sideways (or use the arrows and
//             dots) to move; swiping up and down still scrolls the page. The
//             section is at least one screen tall and grows with its
//             content (the navbar reads real positions, lib/sections.js).
//   pause     the looping motion (aurora, title shimmer, covers) freezes
//             while the section is out of sight - it is sticky from 768 px
//             up, so it stays underneath Work Experience and the footer.
// Pointer effects need a mouse or trackpad. With reduced motion set, the
// section shows at once and nothing moves.
const PROJECTS = profile.projects
const COPY     = content.projects.home

// How many stack chips a card shows; the full list is on /projects
const CHIPS_ON_CARD = 3

// Tilt and drift strength
const TILT_X  = 6    // degrees, top/bottom
const TILT_Y  = 8    // degrees, left/right
const DRIFT   = 12   // px the picture moves against the tilt
const LIFT    = -6   // px the card rises under the mouse
const MAGNET  = 0.3  // share of the mouse offset the button follows

// Phone deck
const PHONE      = '(max-width: 767px)'
const SWIPE_MIN  = 50   // px a swipe must travel to change card
const EDGE_DRAG  = 0.3  // how far the deck follows a drag past the first or last card

export default function ProjectsSection() {
  const sectionRef = useRef(null)
  const kickerRef  = useRef(null)
  const titleRef   = useRef(null)
  const sideRef    = useRef(null)
  const btnRef     = useRef(null)
  const gridRef    = useRef(null)

  // The drawn covers loop only once the section has been seen
  const [playing, setPlaying] = useState(false)

  // Phone deck: the card in front, and the controls the buttons call
  const [active, setActive] = useState(0)
  const deckRef = useRef(null)

  // ── Entrance ────────────────────────────────────────────────
  useEffect(() => {
    const section = sectionRef.current
    const grid    = gridRef.current
    if (!section || !grid) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const items   = [...grid.children]
    const words   = titleRef.current ? [...titleRef.current.querySelectorAll('[data-word]')] : []

    if (reduced) {
      // Top 30% up the screen (a phone section can be taller than the screen)
      const observer = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { setPlaying(true); observer.disconnect() }
      }, { rootMargin: '0px 0px -30% 0px' })
      observer.observe(section)
      return () => observer.disconnect()
    }

    gsap.set(kickerRef.current, { opacity: 0, y: 12 })
    gsap.set(words, { yPercent: 110 })
    gsap.set(sideRef.current, { opacity: 0, y: 16 })
    gsap.set(items, { y: 48, clipPath: 'inset(100% 0% 0% 0% round 16px)' })
    items.forEach(item => {
      gsap.set(item.querySelector('[data-zoom]'), { scale: 1.35 })
      gsap.set(item.querySelectorAll('[data-rise]'), { opacity: 0, y: 14 })
    })

    const tl = gsap.timeline({ paused: true })
    tl.to(kickerRef.current, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' })
      .to(words, { yPercent: 0, duration: 0.8, ease: 'expo.out', stagger: 0.08 }, '-=0.2')
      .to(sideRef.current, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, '-=0.5')
      .add(() => setPlaying(true), '-=0.3')

    // Cards, one after another, each with its picture and text inside
    const start = tl.duration() - 0.45
    items.forEach((item, i) => {
      const at = start + i * 0.09
      tl.to(item, {
        y: 0,
        clipPath: 'inset(0% 0% 0% 0% round 16px)',
        duration: 0.9,
        ease: 'expo.out',
        // The clip would cut off the tilt and the glow later on
        clearProps: 'clipPath,transform',
      }, at)
        .to(item.querySelector('[data-zoom]'), { scale: 1, duration: 1.4, ease: 'expo.out' }, at)
        .to(item.querySelectorAll('[data-rise]'), {
          opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.05,
        }, at + 0.25)
    })

    // Phones: once the cards are in, nudge the deck to show it swipes
    tl.add(() => {
      if (!window.matchMedia(PHONE).matches) return
      gsap.fromTo(grid, { x: 0 }, { x: -36, duration: 0.45, ease: 'power2.inOut', yoyo: true, repeat: 1, delay: 0.2 })
    })

    // Top 30% up the screen (a phone section can be taller than the screen)
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { tl.play(); observer.disconnect() } },
      { rootMargin: '0px 0px -30% 0px' },
    )
    observer.observe(section)
    return () => { observer.disconnect(); tl.kill() }
  }, [])

  // ── Pause the loops while the section cannot be seen ──────────
  // The aurora, the title shimmer and the drawn covers loop forever. From
  // 768 px up this section is sticky, so it stays underneath Work Experience
  // and the footer; without this the browser would keep repainting it
  // behind them on every frame, and their scrolling would stutter.
  // data-live is on from when the section starts rising into view until
  // Work Experience covers it (or, on phones, scrolls it away). The CSS
  // pauses every animation inside when it is off.
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    return watchSection(STEPS.projects, STEPS.experience, (live) => {
      section.toggleAttribute('data-live', live)
    })
  }, [])

  // ── Pointer: tilt, spotlight, drift, magnetic button ────────
  useEffect(() => {
    const grid = gridRef.current
    const btn  = btnRef.current
    if (!grid) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced     = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || reduced) return

    const cleanups = []

    grid.querySelectorAll('[data-card]').forEach(card => {
      gsap.set(card, { '--rx': '0deg', '--ry': '0deg', '--tx': '0px', '--ty': '0px', '--lift': '0px' })

      function onMove(e) {
        const r = card.getBoundingClientRect()
        const x = (e.clientX - r.left) / r.width    // 0 .. 1
        const y = (e.clientY - r.top) / r.height    // 0 .. 1
        // Spotlight position follows the mouse exactly
        gsap.set(card, { '--mx': `${x * 100}%`, '--my': `${y * 100}%` })
        // Tilt and drift ease toward it
        gsap.to(card, {
          '--rx': `${(0.5 - y) * TILT_X * 2}deg`,
          '--ry': `${(x - 0.5) * TILT_Y * 2}deg`,
          '--tx': `${(0.5 - x) * DRIFT * 2}px`,
          '--ty': `${(0.5 - y) * DRIFT * 2}px`,
          '--lift': `${LIFT}px`,
          duration: 0.5,
          ease: 'power3.out',
          overwrite: 'auto',
        })
      }
      function onLeave() {
        gsap.to(card, {
          '--rx': '0deg', '--ry': '0deg', '--tx': '0px', '--ty': '0px', '--lift': '0px',
          duration: 0.8,
          ease: 'elastic.out(1, 0.6)',
          overwrite: 'auto',
        })
      }

      card.addEventListener('pointermove', onMove)
      card.addEventListener('pointerleave', onLeave)
      cleanups.push(() => {
        card.removeEventListener('pointermove', onMove)
        card.removeEventListener('pointerleave', onLeave)
      })
    })

    if (btn) {
      function onBtnMove(e) {
        const r = btn.getBoundingClientRect()
        gsap.to(btn, {
          x: (e.clientX - (r.left + r.width / 2)) * MAGNET,
          y: (e.clientY - (r.top + r.height / 2)) * MAGNET,
          duration: 0.4,
          ease: 'power3.out',
        })
      }
      function onBtnLeave() {
        gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.5)' })
      }
      btn.addEventListener('pointermove', onBtnMove)
      btn.addEventListener('pointerleave', onBtnLeave)
      cleanups.push(() => {
        btn.removeEventListener('pointermove', onBtnMove)
        btn.removeEventListener('pointerleave', onBtnLeave)
      })
    }

    return () => cleanups.forEach(fn => fn())
  }, [])

  // ── Phone deck: swipe, arrows, dots ─────────────────────────
  useEffect(() => {
    const track = gridRef.current
    if (!track) return

    const mq      = window.matchMedia(PHONE)
    const count   = track.children.length
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let index = 0

    // Distance from one card to the next, read live (it follows the screen width)
    const stride = () => {
      const [a, b] = track.children
      return a && b ? b.offsetLeft - a.offsetLeft : 0
    }

    function goTo(i, { instant = false } = {}) {
      if (!mq.matches) return
      index = Math.max(0, Math.min(count - 1, i))
      gsap.to(track, {
        x: -index * stride(),
        duration: instant || reduced ? 0 : 0.6,
        ease: 'power3.out',
        overwrite: 'auto',
      })
      setActive(index)
    }
    deckRef.current = { goTo, next: () => goTo(index + 1), prev: () => goTo(index - 1) }

    // Swipe. touch-action: pan-y (CSS) leaves vertical moves to the browser,
    // so the page still scrolls; a mostly sideways move drags the deck.
    let startX = 0
    let startY = 0
    let dx = 0
    let axis = null      // 'x' once the move is a swipe, 'y' once it is a scroll
    let pressed = false
    let dragged = false  // a swipe ended on a card: do not open it

    function onDown(e) {
      if (!mq.matches) return
      pressed = true
      axis = null
      dx = 0
      startX = e.clientX
      startY = e.clientY
    }
    function onMove(e) {
      if (!pressed) return
      const mx = e.clientX - startX
      const my = e.clientY - startY
      if (!axis && (Math.abs(mx) > 8 || Math.abs(my) > 8)) {
        axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y'
      }
      if (axis !== 'x') return
      if (!dragged && track.setPointerCapture) {
        // Keep the drag even if the finger leaves the deck
        try { track.setPointerCapture(e.pointerId) } catch { /* pointer already gone */ }
      }
      dragged = true
      // Past either end the deck follows the finger only a little
      const atEdge = (index === 0 && mx > 0) || (index === count - 1 && mx < 0)
      dx = atEdge ? mx * EDGE_DRAG : mx
      gsap.set(track, { x: -index * stride() + dx })
    }
    function onUp() {
      if (!pressed) return
      pressed = false
      if (axis !== 'x') return
      if (dx <= -SWIPE_MIN) goTo(index + 1)
      else if (dx >= SWIPE_MIN) goTo(index - 1)
      else goTo(index)
    }
    // A link or picture would start the browser's own drag and cancel the swipe
    function onDragStart(e) {
      if (mq.matches) e.preventDefault()
    }
    function onClickCapture(e) {
      if (dragged) { e.preventDefault(); e.stopPropagation() }
      dragged = false
    }

    // Desktop and phone layouts swap when the screen crosses 768px
    function onLayout() {
      if (mq.matches) goTo(index, { instant: true })
      else gsap.set(track, { clearProps: 'x' })
    }

    track.addEventListener('pointerdown', onDown)
    track.addEventListener('pointermove', onMove)
    track.addEventListener('pointerup', onUp)
    track.addEventListener('pointercancel', onUp)
    track.addEventListener('click', onClickCapture, true)
    track.addEventListener('dragstart', onDragStart)
    window.addEventListener('resize', onLayout)
    mq.addEventListener('change', onLayout)
    return () => {
      track.removeEventListener('pointerdown', onDown)
      track.removeEventListener('pointermove', onMove)
      track.removeEventListener('pointerup', onUp)
      track.removeEventListener('pointercancel', onUp)
      track.removeEventListener('click', onClickCapture, true)
      track.removeEventListener('dragstart', onDragStart)
      window.removeEventListener('resize', onLayout)
      mq.removeEventListener('change', onLayout)
      deckRef.current = null
    }
  }, [])

  return (
    <section ref={sectionRef} className={styles.section} data-step={STEPS.projects}>

      {/* Background: drifting colour and a faint grid */}
      <div className={styles.aurora} aria-hidden><span /><span /><span /></div>
      <div className={styles.gridBg} aria-hidden />

      <div className={styles.inner}>

        <header className={styles.head}>
          <div>
            <p ref={kickerRef} className={styles.kicker}>{COPY.label}</p>
            <h2 ref={titleRef} className={styles.title}>
              {COPY.title.split(' ').map(word => (
                <span key={word} className={styles.mask}>
                  <span data-word className={styles.word}>{word}</span>
                </span>
              ))}
            </h2>
          </div>
          <div ref={sideRef} className={styles.headSide}>
            <p className={styles.note}>{COPY.note}</p>
            <Link ref={btnRef} href="/projects" className={styles.allBtn}>
              {COPY.cta} <FiArrowUpRight aria-hidden />
            </Link>
          </div>
        </header>

        <ul ref={gridRef} className={styles.grid}>
          {PROJECTS.map((project, i) => (
            <li key={project.slug} className={`${styles.item} ${i === active ? styles.current : ''}`}>
              <Link href={project.link} className={styles.card} data-card draggable={false}>
                <div className={styles.media}>
                  {/* zoom: the entrance scale · drift: the hover move and zoom */}
                  <div data-zoom className={styles.zoom}>
                    <div className={styles.drift}>
                      <ProjectCover project={project} play={playing} sizes="(min-width: 768px) 33vw, 30vw" />
                    </div>
                  </div>
                  <span className={styles.num} aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                </div>

                <div className={styles.body}>
                  <span data-rise className={styles.type}>{project.type}</span>
                  <h3 data-rise className={styles.name}><span>{project.title}</span></h3>
                  <p data-rise className={styles.sub}>{project.subtitle}</p>
                  {/* Phone deck only: the longer text and a visible button */}
                  <p className={styles.desc}>{project.desc}</p>
                  <ul data-rise className={styles.chips}>
                    {project.tech.slice(0, CHIPS_ON_CARD).map(tech => <li key={tech}>{tech}</li>)}
                  </ul>
                  <span className={styles.cta}>
                    {hasOwnPage(project) ? COPY.open : COPY.details} <FiArrowUpRight aria-hidden />
                  </span>
                </div>

                <span className={styles.arrow} aria-hidden><FiArrowUpRight /></span>
              </Link>
            </li>
          ))}
        </ul>

        {/* Phone deck controls */}
        <div className={styles.deckNav}>
          <button
            type="button" className={styles.deckBtn}
            onClick={() => deckRef.current?.prev()}
            disabled={active === 0}
            aria-label={COPY.prev}
          >
            <FiArrowLeft />
          </button>

          <div className={styles.dots}>
            {PROJECTS.map((project, i) => (
              <button
                key={project.slug}
                type="button"
                className={`${styles.dot} ${i === active ? styles.dotOn : ''}`}
                onClick={() => deckRef.current?.goTo(i)}
                aria-label={`${COPY.dot} ${i + 1}: ${project.title}`}
                aria-current={i === active}
              />
            ))}
          </div>

          <span className={styles.counter}>
            <b>{String(active + 1).padStart(2, '0')}</b> / {String(PROJECTS.length).padStart(2, '0')}
          </span>

          <button
            type="button" className={styles.deckBtn}
            onClick={() => deckRef.current?.next()}
            disabled={active === PROJECTS.length - 1}
            aria-label={COPY.next}
          >
            <FiArrowRight />
          </button>
        </div>

      </div>
    </section>
  )
}
