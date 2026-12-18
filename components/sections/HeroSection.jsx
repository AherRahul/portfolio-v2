'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import { FaGithub, FaLinkedinIn, FaInstagram } from 'react-icons/fa'
import { FiArrowUpRight, FiMail } from 'react-icons/fi'
import { gsap } from '@/lib/gsap'
import { STEPS, goToSection } from '@/lib/sections'
import { useFitToBox } from '@/lib/useFitToBox'

import profile from '@/data/profile.json'
import content from '@/data/content.json'
import styles from '@/styles/sections/HeroSection.module.css'

const HeroBackground = dynamic(() => import('@/components/three/HeroBackground'), { ssr: false })

const SOCIAL_ICON_MAP = { GitHub: FaGithub, LinkedIn: FaLinkedinIn, Instagram: FaInstagram }
const SIDEBAR_LABELS  = ['Instagram', 'GitHub', 'LinkedIn']

// The job he holds today is the first entry of the experience list
const CURRENT_JOB = profile.experience[0]

// Quick facts shown in the details panel, all read from the data files
const FACTS = [
  { label: content.hero.facts.current,    value: profile.roles.short, note: CURRENT_JOB.company },
  { label: content.hero.facts.experience, value: profile.stats[0].value, note: content.hero.facts.experienceSuffix },
  { label: content.hero.facts.location,   value: CURRENT_JOB.location, note: `Available ${profile.location.availability}` },
  { label: content.hero.facts.openTo,     value: content.hero.facts.openToValue, note: content.hero.availableLabel },
]

function splitTagline(text, highlight) {
  if (!highlight) return [text]
  const parts = text.split(highlight)
  return parts.reduce((acc, part, i) => {
    acc.push(part)
    if (i < parts.length - 1) {
      acc.push(<span key={i} className={styles.taglineAccent}>{highlight}</span>)
    }
    return acc
  }, [])
}

export default function HeroSection() {
  const sectionRef = useRef(null)
  const photoRef   = useRef(null)
  const badgeRef   = useRef(null)
  const greetRef   = useRef(null)
  const nameRef    = useRef(null)
  const taglineRef = useRef(null)
  const bioRef     = useRef(null)
  const panelRef   = useRef(null)
  const actionsRef = useRef(null)
  const socialRef  = useRef(null)
  const contentRef = useRef(null)
  const fitRef     = useRef(null)

  // Jump through page.js's goTo (lib/sections.js), like the navbar links
  function handleViewProjects() {
    goToSection(STEPS.projects)
  }

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    // The right column rises in, top to bottom
    const fadeY = [
      greetRef.current, nameRef.current, taglineRef.current,
      bioRef.current, panelRef.current, actionsRef.current,
    ].filter(Boolean)

    gsap.set(fadeY, { opacity: 0, y: 30 })
    if (photoRef.current)  gsap.set(photoRef.current,  { opacity: 0, x: -80 })
    if (badgeRef.current)  gsap.set(badgeRef.current,  { opacity: 0, scale: 0.85 })
    if (socialRef.current) gsap.set(socialRef.current, { opacity: 0, x: -20 })

    const tl = gsap.timeline({ paused: true })
    tl.to(photoRef.current, { opacity: 1, x: 0, duration: 0.8, ease: 'power2.out' })
      .to(fadeY, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out', stagger: 0.1 }, '-=0.55')
      .to(socialRef.current, { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out' }, '-=0.4')
    // The badge is only rendered while he is available
    if (badgeRef.current) {
      tl.to(badgeRef.current, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.6)' }, '-=0.5')
    }

    // Plays once the section's top is 30% up the screen. (Not "30% of the
    // section visible": on phones a section can be taller than the screen.)
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { tl.play(); observer.disconnect() } },
      { rootMargin: '0px 0px -30% 0px' },
    )
    observer.observe(section)
    return () => { observer.disconnect(); tl.kill() }
  }, [])

  // Shrinks the right column when the screen is too short for it
  useFitToBox(contentRef, fitRef)

  const sidebarSocials = SIDEBAR_LABELS
    .map(label => profile.socials.find(s => s.label === label))
    .filter(Boolean)

  return (
    <section ref={sectionRef} className={styles.section} data-step={STEPS.hero}>

      <HeroBackground />

      {/* Social Sidebar */}
      <div ref={socialRef} className={styles.socialSidebar}>
        {sidebarSocials.map(social => {
          const Icon = SOCIAL_ICON_MAP[social.label]
          if (!Icon) return null
          return (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
              aria-label={social.label}
            >
              <Icon size={15} />
              <span className={styles.socialLabel}>{social.label}</span>
            </a>
          )
        })}
        <div className={styles.scrollIndicator}>
          <span className={styles.scrollText}>Scroll down</span>
          <svg width="14" height="22" viewBox="0 0 14 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <rect x="1" y="1" width="12" height="20" rx="6" stroke="currentColor" strokeWidth="1.5"/>
            <circle cx="7" cy="6" r="2" fill="currentColor"/>
          </svg>
        </div>
      </div>

      {/* Left: the cutout photo, standing on the bottom edge */}
      <div className={styles.photoCol}>
        <div ref={photoRef} className={styles.photo}>
          <span className={styles.photoGlow} aria-hidden="true" />
          <Image
            src="/assets/hero-cutout.webp" alt={profile.name.full}
            fill priority quality={95}
            sizes="(min-width: 768px) 36vw, 60vw"
            className={styles.photoImg}
          />
        </div>

        {profile.available && (
          <div ref={badgeRef} className={styles.availBadge}>
            <span className={styles.availDot} />
            {content.hero.availableLabel}
          </div>
        )}
      </div>

      {/* Right: everything about him */}
      <div ref={contentRef} className={styles.content}>
        <div ref={fitRef} className={styles.fit}>

          {/* Greeting + role */}
          <p ref={greetRef} className={styles.greeting}>
            <span className={styles.greetText}>{content.hero.greeting}</span>
            <span className={styles.greetRule} aria-hidden="true" />
            <span className={styles.roleText}>{profile.roles.short}</span>
          </p>

          {/* Name */}
          <h2 ref={nameRef} className={styles.name}>{profile.name.full}</h2>

          {/* Tagline */}
          <p ref={taglineRef} className={styles.tagline}>
            {splitTagline(profile.tagline, content.hero.taglineHighlight)}
          </p>

          {/* Short bio */}
          <p ref={bioRef} className={styles.bio}>{profile.bio}</p>

          {/* Details panel: quick facts, career journey, core stack */}
          <div ref={panelRef} className={styles.panel}>

            <dl className={styles.facts}>
              {FACTS.map(fact => (
                <div key={fact.label} className={styles.fact}>
                  <dt className={styles.factLabel}>{fact.label}</dt>
                  <dd className={styles.factValue}>{fact.value}</dd>
                  <dd className={styles.factNote}>{fact.note}</dd>
                </div>
              ))}
            </dl>

            <div className={styles.journey}>
              <p className={styles.panelLabel}>{content.hero.journeyLabel}</p>
              <ol className={styles.journeyList}>
                {profile.experience.map((job, i) => (
                  <li key={job.id} className={`${styles.journeyItem} ${i === 0 ? styles.journeyNow : ''}`}>
                    <span className={styles.journeyDot} aria-hidden="true" />
                    <span className={styles.journeyPeriod}>{job.period} - {job.periodEnd}</span>
                    <span className={styles.journeyCompany}>{job.company}</span>
                    <span className={styles.journeyRole}>{job.role}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className={styles.stack}>
              <p className={styles.panelLabel}>{content.hero.stackLabel}</p>
              <ul className={styles.stackList}>
                {content.hero.stack.map(skill => (
                  <li key={skill} className={styles.stackItem}>{skill}</li>
                ))}
              </ul>
            </div>

          </div>

          {/* Actions + stats */}
          <div ref={actionsRef} className={styles.actions}>
            <button type="button" className={styles.viewBtn} onClick={handleViewProjects}>
              {content.hero.ctaLabel} <FiArrowUpRight />
            </button>
            <a href={`mailto:${profile.email}`} className={styles.mailBtn} aria-label={profile.email}>
              <FiMail /> <span className={styles.mailText}>{profile.email}</span>
            </a>

            <div className={styles.stats}>
              {[...profile.stats, content.hero.specialistStat].map(s => (
                <div key={s.label} className={styles.statCard}>
                  <span className={styles.statValue}>{s.value}</span>
                  <span className={styles.statLabel}>{s.label}</span>
                </div>
              ))}
            </div>
          </div>

  </div>
      </div>

    </section>
  )
}
