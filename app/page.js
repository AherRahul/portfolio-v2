'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import Navbar from '@/components/ui/Navbar'
import VideoIntro from '@/components/sections/VideoIntro'
import HeroSection from '@/components/sections/HeroSection'
import AlgoInsightSection from '@/components/sections/AlgoInsightSection'
import ProjectsSection from '@/components/sections/ProjectsSection'
import WorkExperienceSection from '@/components/sections/WorkExperienceSection'
import PublicationsFooterSection from '@/components/sections/PublicationsFooterSection'
import ScreenLoader from '@/components/sections/ScreenLoader'
import Cursor from '@/components/ui/Cursor'
import { TOTAL_STEPS, SECTION_GOTO_EVENT, stepTop, currentStep, isPhoneLayout } from '@/lib/sections'

// One step = one screen of scroll. The step map (which step is which section)
// lives in lib/sections.js (steps 0..7).
const TOTAL = TOTAL_STEPS

export default function Home() {
  const mainRef = useRef(null)
  const idxRef = useRef(0)
  const busyRef = useRef(false)
  const tweenRef = useRef(null)
  const [showLoader, setShowLoader] = useState(true)

  // The page itself never scrolls here (<main> does). A layout effect, so that
  // leaving the page unlocks it BEFORE the next page mounts: Next.js scrolls to
  // a link's #hash (the home project cards open /projects#askboard and so on)
  // as the next page mounts, and a normal effect's cleanup runs after that,
  // when the locked page has already refused the scroll.
  useLayoutEffect(() => {
    document.documentElement.classList.add('home-scroll-locked')
    document.body.classList.add('home-scroll-locked')

    return () => {
      document.documentElement.classList.remove('home-scroll-locked')
      document.body.classList.remove('home-scroll-locked')
    }
  }, [])

  useEffect(() => {
    const el = mainRef.current
    if (!el) return

    // ── Step to a section ─────────────────────────────────────
    // The page stops at both ends: scrolling down on the footer or up on the
    // video intro does nothing. (It used to wrap round to the other end, which
    // made the page loop forever.)
    // force: navbar / CTA jumps. They are honoured even while a scroll is
    // animating (the running tween is replaced), and only skipped when the
    // page already sits exactly on that step.
    function goTo(idx, { force = false } = {}) {
      if (idx < 0 || idx >= TOTAL) return
      // One screen per step from 768 px up; on phones the step's real
      // position, since sections there are as tall as their content
      const target = stepTop(idx, el)
      if (force) {
        if (Math.abs(el.scrollTop - target) < 2) return
      } else if (idx === idxRef.current || busyRef.current) {
        return
      }

      idxRef.current = idx
      busyRef.current = true
      tweenRef.current?.kill()
      tweenRef.current = gsap.to(el, {
        scrollTop: target,
        duration: 1.0,
        ease: 'power3.inOut',
        onComplete: () => { setTimeout(() => { busyRef.current = false }, 600) },
      })
    }

    function onWheel(e) {
      // The phone layout (below 768 px) scrolls natively with a wheel too:
      // its sections are as tall as their content, and a whole-section jump
      // per wheel tick skipped everything below the first screen of a tall
      // one (a narrow window, or DevTools' device mode). Checked per event,
      // so it follows the window being resized across 768 px.
      if (isPhoneLayout()) return
      e.preventDefault()
      if (busyRef.current) return
      goTo(idxRef.current + (e.deltaY > 0 ? 1 : -1))
    }

    let touchY = 0
    function onTouchStart(e) { touchY = e.touches[0].clientY }
    function onTouchEnd(e) {
      const dy = touchY - e.changedTouches[0].clientY
      if (Math.abs(dy) < 40 || busyRef.current) return
      goTo(idxRef.current + (dy > 0 ? 1 : -1))
    }

    function onScroll() {
      idxRef.current = currentStep(el)
    }

    // Navbar links / CTA buttons (goToSection in lib/sections.js)
    function onSectionGoto(e) {
      goTo(e.detail.step, { force: true })
    }

    // Phones (< 768 px) keep native scrolling (touch and wheel), which
    // simply stops at the footer. Wider touch screens step one section per
    // swipe, like a wheel.
    const isMobile = window.matchMedia('(max-width: 767px)').matches

    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener(SECTION_GOTO_EVENT, onSectionGoto)

    if (!isMobile) {
      el.addEventListener('touchstart', onTouchStart, { passive: true })
      el.addEventListener('touchend', onTouchEnd, { passive: true })
    }

    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('scroll', onScroll)
      window.removeEventListener(SECTION_GOTO_EVENT, onSectionGoto)
      if (!isMobile) {
        el.removeEventListener('touchstart', onTouchStart)
        el.removeEventListener('touchend', onTouchEnd)
      }
      tweenRef.current?.kill()
    }
  }, [])

  return (
    <>
      <Cursor />
      {showLoader && (
        <ScreenLoader onDismiss={() => setShowLoader(false)} />
      )}

      <Navbar />
      <main ref={mainRef} style={{ height: '100vh', overflowY: 'scroll', overscrollBehavior: 'none' }}>
        <div>
          <VideoIntro />
          <HeroSection />
          <AlgoInsightSection />
          <ProjectsSection />
          <WorkExperienceSection />
          <PublicationsFooterSection />
        </div>
      </main>
    </>
  )
}
